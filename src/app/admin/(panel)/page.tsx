import type { Metadata } from "next";
import Link from "next/link";
import {
  Aviso, CabeceraPanel, EstadoPastilla, EstadoVacio, Panel, Pastilla, TarjetaEstadistica, fechaCorta, fechaHora,
} from "@/components/admin/ui";
import { describirActividad } from "@/lib/admin/actividad";
import { obtenerResumen } from "@/lib/admin/resumen";
import { exigirModulo } from "@/lib/admin/sesion";

export const metadata: Metadata = { title: "Panel" };

const AVISOS: Record<string, { tono: "error" | "exito"; texto: string }> = {
  "sin-permiso": { tono: "error", texto: "Tu cuenta no tiene permiso para entrar a esa sección." },
  "contrasena-guardada": { tono: "exito", texto: "Tu contraseña quedó guardada." },
};

const NOMBRE_ESTADO_CURSO: Record<string, string> = { abierto: "Inscripciones abiertas", en_curso: "En curso" };
const NOMBRE_ESTADO_INSCRIPCION: Record<string, string> = {
  recibida: "Recibida", aceptada: "Aceptada", en_espera: "En espera", cancelada: "Cancelada",
};

export default async function PaginaPanel({ searchParams }: PageProps<"/admin">) {
  const { supabase, perfil } = await exigirModulo("dashboard");
  const [{ aviso }, r] = await Promise.all([searchParams, obtenerResumen(supabase, perfil)]);
  const mensaje = typeof aviso === "string" ? AVISOS[aviso] : undefined;
  const ambito = r.esAdmin ? "de todas las ramas y organizaciones" : `de ${perfil.espacio?.nombre ?? "tu espacio"}`;

  return (
    <div className="grid gap-8">
      <CabeceraPanel titulo={`Hola, ${perfil.nombre.split(" ")[0]}`}
        bajada={`Resumen ${ambito}. Los datos salen de la base del panel; el sitio público sigue usando su contenido actual hasta que se migre cada módulo.`} />

      {mensaje && <Aviso tono={mensaje.tono}>{mensaje.texto}</Aviso>}
      {r.hayErrores && <Aviso tono="error">No se pudieron cargar algunos indicadores. Recarga la página en un momento.</Aviso>}

      <section aria-labelledby="indicadores">
        <h2 id="indicadores" className="sr-only">Indicadores</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {r.esAdmin && (
            <TarjetaEstadistica titulo="Usuarios" valor={r.usuarios} icono="usuarios" href="/admin/usuarios"
              detalle={r.usuariosActivos === null ? undefined : `${r.usuariosActivos} con la cuenta activa`} />
          )}
          <TarjetaEstadistica titulo="Publicaciones publicadas" valor={r.publicadas} icono="noticias" href="/admin/publicaciones?estado=publicado" />
          <TarjetaEstadistica titulo="Pendientes de aprobación" valor={r.pendientes} icono="documento"
            href={r.esAdmin && r.pendientesDetalle.fotos > 0 && !r.pendientesDetalle.publicaciones ? "/admin/galeria/revision" : "/admin/publicaciones?estado=en_revision"}
            detalle={`${r.pendientesDetalle.publicaciones} publicaciones · ${r.pendientesDetalle.eventos} eventos · ${r.pendientesDetalle.fotos} fotos`} />
          <TarjetaEstadistica titulo="Próximos eventos" valor={r.eventos.total} icono="calendario" href="/admin/calendario" />
          <TarjetaEstadistica titulo="Cursos activos" valor={r.cursos.total} icono="cursos" detalle="Abiertos o en curso" />
          <TarjetaEstadistica titulo="Inscripciones" valor={r.inscripciones.total} icono="inscripcion"
            detalle={r.esAdmin ? "Recibidas en total" : "De los eventos de tu espacio"} />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel titulo="Próximos eventos" id="eventos">
          {r.eventos.lista.length === 0 ? (
            <EstadoVacio titulo="No hay eventos próximos en el panel" icono="calendario">
              El calendario público sigue mostrando los eventos actuales del sitio. Aparecerán aquí cuando se gestionen desde el panel.
            </EstadoVacio>
          ) : (
            <ul className="divide-y divide-borde">
              {r.eventos.lista.map((e) => (
                <li key={e.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3">
                  <div>
                    <p className="font-bold text-scout-oscuro">{e.titulo}</p>
                    <p className="text-[0.9375rem] text-gris">
                      {fechaCorta(e.inicia_en)}{e.termina_en !== e.inicia_en && ` – ${fechaCorta(e.termina_en)}`}
                      {e.espacio && ` · ${e.espacio.nombre}`}{e.lugar && ` · ${e.lugar}`}
                    </p>
                  </div>
                  <EstadoPastilla estado={e.estado} tipo="evento" />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel titulo="Cursos activos" id="cursos">
          {r.cursos.lista.length === 0 ? (
            <EstadoVacio titulo="No hay cursos abiertos o en curso en el panel" icono="cursos">
              La página de cursos del sitio sigue usando su información actual.
            </EstadoVacio>
          ) : (
            <ul className="divide-y divide-borde">
              {r.cursos.lista.map((c) => (
                <li key={c.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3">
                  <div>
                    <p className="font-bold text-scout-oscuro">{c.nombre}</p>
                    <p className="text-[0.9375rem] text-gris">
                      {[c.modalidad, c.inicia_en && `Inicia el ${fechaCorta(c.inicia_en)}`].filter(Boolean).join(" · ") || "Sin fecha"}
                    </p>
                  </div>
                  <Pastilla tono={c.estado === "abierto" ? "morado" : "lavanda"}>{NOMBRE_ESTADO_CURSO[c.estado] ?? c.estado}</Pastilla>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel titulo="Inscripciones recientes" id="inscripciones">
          {r.inscripciones.lista.length === 0 ? (
            <EstadoVacio titulo="Todavía no hay inscripciones" icono="inscripcion">
              Las inscripciones actuales se reciben por formularios externos. Las que lleguen por el sitio aparecerán aquí.
            </EstadoVacio>
          ) : (
            <ul className="divide-y divide-borde">
              {r.inscripciones.lista.map((i) => (
                <li key={i.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3">
                  <div>
                    <p className="font-bold text-scout-oscuro">{i.nombre}</p>
                    <p className="text-[0.9375rem] text-gris">
                      {i.curso?.nombre ?? i.evento?.titulo} · {fechaHora(i.creado_en)}
                    </p>
                  </div>
                  <Pastilla tono={i.estado === "aceptada" ? "verde" : i.estado === "cancelada" ? "gris" : "lavanda"}>
                    {NOMBRE_ESTADO_INSCRIPCION[i.estado]}
                  </Pastilla>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel titulo="Actividad reciente" id="actividad">
          {r.actividad.length === 0 ? (
            <EstadoVacio titulo="Sin actividad registrada" icono="actividad" />
          ) : (
            <ol className="divide-y divide-borde">
              {r.actividad.map((a) => {
                const d = describirActividad(a);
                return (
                  <li key={a.id} className="py-3">
                    <p><strong className="text-scout-oscuro">{d.quien}</strong> {d.que}</p>
                    <p className="text-[0.9375rem] text-gris"><time dateTime={a.creado_en}>{fechaHora(a.creado_en)}</time></p>
                  </li>
                );
              })}
            </ol>
          )}
        </Panel>
      </div>

      {r.esAdmin && (
        <p className="text-[0.9375rem] text-gris">
          ¿Hace falta dar acceso a alguien? <Link href="/admin/usuarios/nuevo" className="enlace">Crear una cuenta</Link>
        </p>
      )}
    </div>
  );
}
