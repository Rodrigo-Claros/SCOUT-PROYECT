import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { describirActividad } from "../../src/lib/admin/actividad.ts";
import {
  contrasenaSegura, erroresPorCampo, esquemaCambioContrasena, esquemaConfirmar, esquemaEditarUsuario, esquemaIngreso,
  esquemaNuevaContrasena, esquemaNuevoUsuario, leerFormulario,
} from "../../src/lib/admin/validacion.ts";

describe("inicio de sesión", () => {
  test("normaliza el correo", () => {
    const r = esquemaIngreso.parse({ correo: "  Ana.Perez@Outlook.COM ", contrasena: "x" });
    assert.equal(r.correo, "ana.perez@outlook.com");
  });
  test("pide correo válido y contraseña", () => {
    const r = esquemaIngreso.safeParse({ correo: "no-es-correo", contrasena: "" });
    assert.equal(r.success, false);
    if (!r.success) assert.deepEqual(Object.keys(erroresPorCampo(r.error)).sort(), ["contrasena", "correo"]);
  });
});

describe("contraseñas", () => {
  test("exige 10 caracteres, mayúscula, minúscula y número", () => {
    for (const mala of ["Corta1", "sinmayusculas1", "SINMINUSCULAS1", "SinNumerosAqui", "a".repeat(73) + "A1"]) {
      assert.equal(contrasenaSegura.safeParse(mala).success, false, mala);
    }
    assert.equal(contrasenaSegura.safeParse("Siempre-Listos2026").success, true);
  });
  test("la confirmación debe coincidir", () => {
    const r = esquemaNuevaContrasena.safeParse({ contrasena: "Siempre-Listos2026", confirmacion: "Siempre-Listos2025" });
    assert.equal(r.success, false);
    if (!r.success) assert.equal(erroresPorCampo(r.error).confirmacion, "Las contraseñas no coinciden.");
  });
  test("la nueva debe ser distinta de la actual", () => {
    const r = esquemaCambioContrasena.safeParse({ actual: "Siempre-Listos2026", contrasena: "Siempre-Listos2026", confirmacion: "Siempre-Listos2026" });
    assert.equal(r.success, false);
  });
});

describe("cuentas", () => {
  test("acepta una cuenta válida y vacía el cargo opcional", () => {
    const r = esquemaNuevoUsuario.parse({ nombre: " Ana Pérez ", correo: "ana@outlook.com", cargo: "", rol: "coordinador_rama", espacio_id: "caminantes" });
    assert.equal(r.nombre, "Ana Pérez");
    assert.equal(r.cargo, null);
  });
  test("rechaza roles inventados", () => {
    const r = esquemaNuevoUsuario.safeParse({ nombre: "Ana", correo: "ana@outlook.com", rol: "superadmin", espacio_id: "nacional" });
    assert.equal(r.success, false);
  });
  test("rechaza espacios con caracteres raros (inyección de filtros)", () => {
    const r = esquemaNuevoUsuario.safeParse({ nombre: "Ana", correo: "ana@outlook.com", rol: "coordinador_rama", espacio_id: "rovers,activo.eq.true" });
    assert.equal(r.success, false);
  });
  test("al editar exige un id válido", () => {
    assert.equal(esquemaEditarUsuario.safeParse({ id: "1 or 1=1", nombre: "Ana", rol: "organizacion", espacio_id: "red-nacional-de-jovenes" }).success, false);
  });
  test("leerFormulario ignora archivos y campos que no se pidieron", () => {
    const datos = new FormData();
    datos.set("nombre", "Ana");
    datos.set("rol", "admin_nacional");
    datos.set("archivo", new Blob(["x"]));
    assert.deepEqual(leerFormulario(datos, ["nombre", "archivo"]), { nombre: "Ana", archivo: undefined });
  });
});

describe("enlace de confirmación", () => {
  test("solo acepta tokens con formato esperado", () => {
    assert.equal(esquemaConfirmar.safeParse({ token_hash: "pkce_0123456789abcdef", type: "recovery" }).success, true);
    assert.equal(esquemaConfirmar.safeParse({ token_hash: "<script>", type: "recovery" }).success, false);
    assert.equal(esquemaConfirmar.safeParse({ token_hash: "0123456789abcdef", type: "signup" }).success, false);
  });
});

describe("bitácora", () => {
  test("describe las acciones en español", () => {
    assert.deepEqual(describirActividad({ actor_nombre: "Ana", accion: "iniciar_sesion", entidad: "sesion", detalle: {} }),
      { quien: "Ana", que: "inició sesión" });
    assert.equal(describirActividad({ actor_nombre: "Ana", accion: "desactivar", entidad: "perfiles", detalle: { titulo: "Luis" } }).que,
      "desactivó la cuenta de «Luis»");
    assert.equal(describirActividad({ actor_nombre: null, accion: "cambiar_estado", entidad: "publicaciones", detalle: { titulo: "Aviso", estado: "publicado" } }).que,
      "cambió la publicación «Aviso» a «Publicado»");
  });
});
