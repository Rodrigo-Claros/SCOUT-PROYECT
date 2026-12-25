import "server-only";
import type { Perfil } from "./sesion";
import type { clienteSesion } from "@/lib/supabase/servidor";

// Indicadores del dashboard. Todas las consultas usan la sesión de quien mira:
// RLS limita los datos a su espacio y no se calcula nada que no esté en la base.

type Cliente = Awaited<ReturnType<typeof clienteSesion>>;

/** Fecha de hoy en El Salvador (AAAA-MM-DD). */
export const hoySV = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/El_Salvador" }).format(new Date());

export async function obtenerResumen(supabase: Cliente, perfil: Perfil) {
  const esAdmin = perfil.rol === "admin_nacional";
  const espacio = perfil.espacio_id;
  const hoy = hoySV();

  const ahora = new Date().toISOString();
  const contar = (tabla: "publicaciones" | "eventos" | "fotos") => {
    const q = supabase.from(tabla).select("id", { count: "exact", head: true });
    return esAdmin ? q : q.eq("espacio_id", espacio);
  };
  // Publicadas = «publicado» o «programado» cuya hora ya llegó.
  const publicadasQ = contar("publicaciones").or(`estado.eq.publicado,and(estado.eq.programado,publicado_en.lte.${ahora})`);
  const eventos = () => {
    const q = supabase.from("eventos").select("id, titulo, inicia_en, termina_en, lugar, estado, espacio:espacios(nombre)", { count: "exact" })
      .gte("termina_en", hoy).in("estado", ["publicado", "en_revision", "borrador"])
      .order("inicia_en").limit(5);
    return esAdmin ? q : q.eq("espacio_id", espacio);
  };

  const [usuarios, activos, publicadas, pendientes, eventosPendientes, fotosPendientes, proximos, cursos, inscripciones, actividad] = await Promise.all([
    esAdmin ? supabase.from("perfiles").select("id", { count: "exact", head: true }) : null,
    esAdmin ? supabase.from("perfiles").select("id", { count: "exact", head: true }).eq("activo", true) : null,
    publicadasQ,
    contar("publicaciones").eq("estado", "en_revision"),
    contar("eventos").eq("estado", "en_revision"),
    contar("fotos").eq("estado", "pendiente"),
    eventos(),
    supabase.from("cursos").select("id, nombre, estado, inicia_en, modalidad", { count: "exact" })
      .in("estado", ["abierto", "en_curso"]).order("inicia_en", { nullsFirst: false }).limit(5),
    supabase.from("inscripciones")
      .select("id, nombre, estado, creado_en, curso:cursos(nombre), evento:eventos(titulo)", { count: "exact" })
      .order("creado_en", { ascending: false }).limit(5),
    supabase.from("actividad").select("id, actor_nombre, accion, entidad, detalle, creado_en")
      .order("creado_en", { ascending: false }).limit(8),
  ]);

  const respuestas = [usuarios, activos, publicadas, pendientes, eventosPendientes, fotosPendientes, proximos, cursos, inscripciones, actividad];
  const fallos = respuestas.filter((r) => r?.error);
  for (const f of fallos) console.error("Dashboard:", f?.error?.message);

  return {
    esAdmin,
    hayErrores: fallos.length > 0,
    usuarios: usuarios?.error ? null : usuarios?.count ?? null,
    usuariosActivos: activos?.error ? null : activos?.count ?? null,
    publicadas: publicadas.error ? null : publicadas.count ?? 0,
    pendientes: pendientes.error || eventosPendientes.error || fotosPendientes.error ? null
      : (pendientes.count ?? 0) + (eventosPendientes.count ?? 0) + (fotosPendientes.count ?? 0),
    pendientesDetalle: { publicaciones: pendientes.count ?? 0, eventos: eventosPendientes.count ?? 0, fotos: fotosPendientes.count ?? 0 },
    eventos: { total: proximos.error ? null : proximos.count ?? 0, lista: proximos.data ?? [] },
    cursos: { total: cursos.error ? null : cursos.count ?? 0, lista: cursos.data ?? [] },
    inscripciones: { total: inscripciones.error ? null : inscripciones.count ?? 0, lista: inscripciones.data ?? [] },
    actividad: actividad.data ?? [],
  };
}
