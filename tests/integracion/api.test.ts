// Pruebas contra la API real de Supabase (local): inicia sesión como cada perfil e intenta
// saltarse los permisos con peticiones hechas a mano, como lo haría alguien desde el navegador.
// Requiere `npx supabase start` y .env.local con las claves locales. Nunca corre contra producción.
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const publica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const secreta = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const esLocal = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url);
const omitir = !url || !publica || !secreta ? "faltan las variables de Supabase" : !esLocal ? "solo corre contra Supabase local" : false;

const opciones = { auth: { persistSession: false, autoRefreshToken: false } };
const sufijo = Date.now().toString(36);
const CONTRASENA = "Prueba-Integracion-2026";
const cuentas = {
  caminantes: { correo: `caminantes-${sufijo}@prueba.local`, rol: "coordinador_rama", espacio: "caminantes" },
  rovers: { correo: `rovers-${sufijo}@prueba.local`, rol: "coordinador_rama", espacio: "rovers" },
  rndj: { correo: `rndj-${sufijo}@prueba.local`, rol: "organizacion", espacio: "red-nacional-de-jovenes" },
} as const;
const ids: Record<string, string> = {};
let servicio: SupabaseClient;
let borradorRovers = "";

async function entrar(clave: keyof typeof cuentas) {
  const cliente = createClient(url, publica, opciones);
  const { error } = await cliente.auth.signInWithPassword({ email: cuentas[clave].correo, password: CONTRASENA });
  assert.equal(error, null, `no pudo entrar ${clave}`);
  return cliente;
}

describe("permisos a través de la API", { skip: omitir }, () => {
  before(async () => {
    servicio = createClient(url, secreta, opciones);
    for (const [clave, c] of Object.entries(cuentas)) {
      const { data, error } = await servicio.auth.admin.createUser({ email: c.correo, password: CONTRASENA, email_confirm: true });
      assert.equal(error, null);
      ids[clave] = data.user!.id;
      const { error: e2 } = await servicio.from("perfiles").insert({ id: data.user!.id, correo: c.correo, nombre: `Prueba ${clave}`, rol: c.rol, espacio_id: c.espacio });
      assert.equal(e2, null);
    }
    const { data } = await servicio.from("publicaciones")
      .insert({ espacio_id: "rovers", titulo: "Borrador privado de Rovers", slug: `borrador-rovers-${sufijo}` }).select("id").single();
    borradorRovers = data!.id;
  });

  after(async () => {
    if (!servicio) return;
    await servicio.from("publicaciones").delete().like("slug", `%-${sufijo}`);
    for (const id of Object.values(ids)) await servicio.auth.admin.deleteUser(id);
  });

  test("nadie puede registrarse por su cuenta", async () => {
    const anonimo = createClient(url, publica, opciones);
    const { data, error } = await anonimo.auth.signUp({ email: `intruso-${sufijo}@prueba.local`, password: CONTRASENA });
    assert.ok(error, "el registro público debe estar desactivado");
    assert.equal(data.user, null);
  });

  test("Caminantes no ve ni modifica borradores de Rovers", async () => {
    const c = await entrar("caminantes");
    const { data: visibles } = await c.from("publicaciones").select("id").eq("id", borradorRovers);
    assert.deepEqual(visibles, []);
    const { data: editadas } = await c.from("publicaciones").update({ titulo: "Hackeado" }).eq("id", borradorRovers).select("id");
    assert.deepEqual(editadas, []);
    const { data: borradas } = await c.from("publicaciones").delete().eq("id", borradorRovers).select("id");
    assert.deepEqual(borradas, []);
    const { data: intacta } = await servicio.from("publicaciones").select("titulo").eq("id", borradorRovers).single();
    assert.equal(intacta!.titulo, "Borrador privado de Rovers");
  });

  test("Caminantes no crea en Rovers ni publica sin aprobación", async () => {
    const c = await entrar("caminantes");
    const ajena = await c.from("publicaciones").insert({ espacio_id: "rovers", titulo: "Intruso", slug: `intruso-${sufijo}` });
    assert.equal(ajena.error?.code, "42501");
    const directa = await c.from("publicaciones").insert({ espacio_id: "caminantes", titulo: "Directa", slug: `directa-${sufijo}`, estado: "publicado" });
    assert.equal(directa.error?.code, "42501");
    const propia = await c.from("publicaciones").insert({ espacio_id: "caminantes", titulo: "Borrador propio", slug: `propio-${sufijo}` });
    assert.equal(propia.error, null);
  });

  test("un coordinador no puede darse otro rol ni ver otras cuentas", async () => {
    const c = await entrar("caminantes");
    const { data: cambiadas } = await c.from("perfiles").update({ rol: "admin_nacional", espacio_id: "nacional" }).eq("id", ids.caminantes).select("id");
    assert.deepEqual(cambiadas, []);
    const { data: perfiles } = await c.from("perfiles").select("id");
    assert.deepEqual(perfiles?.map((p) => p.id), [ids.caminantes]);
    const { data: real } = await servicio.from("perfiles").select("rol").eq("id", ids.caminantes).single();
    assert.equal(real!.rol, "coordinador_rama");
  });

  test("las funciones internas y la bitácora no se pueden usar desde la API", async () => {
    const c = await entrar("caminantes");
    const rpc = await c.schema("privado" as "public").rpc("es_admin" as never);
    assert.ok(rpc.error, "el esquema privado no debe estar expuesto");
    const bitacora = await c.from("actividad").insert({ accion: "falsa", entidad: "perfiles" });
    assert.ok(bitacora.error);
  });

  test("la RNDJ trabaja solo en su apartado", async () => {
    const o = await entrar("rndj");
    assert.equal((await o.from("publicaciones").insert({ espacio_id: "red-nacional-de-jovenes", titulo: "Aviso RNDJ", slug: `aviso-rndj-${sufijo}` })).error, null);
    assert.equal((await o.from("publicaciones").insert({ espacio_id: "manada", titulo: "Aviso Manada", slug: `aviso-manada-${sufijo}` })).error?.code, "42501");
  });

  test("una cuenta desactivada pierde el acceso de inmediato", async () => {
    const r = await entrar("rovers"); // sesión abierta antes de desactivar
    await servicio.from("perfiles").update({ activo: false }).eq("id", ids.rovers);
    await servicio.auth.admin.updateUserById(ids.rovers, { ban_duration: "876000h" });
    const { data } = await r.from("publicaciones").select("id").eq("id", borradorRovers);
    assert.deepEqual(data, [], "con la sesión vieja ya no ve los borradores de su rama");
    const nuevo = createClient(url, publica, opciones);
    const { error } = await nuevo.auth.signInWithPassword({ email: cuentas.rovers.correo, password: CONTRASENA });
    assert.equal(error?.code, "user_banned");
  });

  test("un visitante anónimo solo ve lo publicado", async () => {
    const anonimo = createClient(url, publica, opciones);
    assert.ok((await anonimo.from("perfiles").select("id")).error);
    assert.ok((await anonimo.from("inscripciones").select("id")).error);
    const { data } = await anonimo.from("publicaciones").select("estado");
    assert.ok((data ?? []).every((p) => p.estado === "publicado"));
  });
});
