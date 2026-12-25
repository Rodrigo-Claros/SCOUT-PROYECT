import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AccesoCuenta, BotonEstadoCuenta, FormularioEditarUsuario, type OpcionEspacio,
} from "@/components/admin/FormulariosUsuario";
import { Aviso, CabeceraPanel, EstadoCuenta, EstadoVacio, EtiquetaRol, Panel, fechaHora } from "@/components/admin/ui";
import { describirActividad } from "@/lib/admin/actividad";
import { exigirModulo } from "@/lib/admin/sesion";
import { esquemaIdUsuario } from "@/lib/admin/validacion";
import { clienteServicio } from "@/lib/supabase/servicio";

export const metadata: Metadata = { title: "Editar cuenta" };

export default async function PaginaUsuario({ params }: PageProps<"/admin/usuarios/[id]">) {
  const { supabase, perfil: yo } = await exigirModulo("usuarios");
  const r = esquemaIdUsuario.safeParse(await params);
  if (!r.success) notFound();
  const id = r.data.id;

  const [{ data: perfil }, { data: espacios }, { data: actividad }, auth] = await Promise.all([
    supabase.from("perfiles")
      .select("id, nombre, correo, cargo, rol, espacio_id, activo, creado_en, ultima_actividad_en, espacio:espacios(nombre)")
      .eq("id", id).maybeSingle(),
    supabase.from("espacios").select("id, nombre, tipo").eq("activo", true).order("nombre"),
    supabase.from("actividad").select("id, actor_nombre, accion, entidad, detalle, creado_en")
      .or(`actor_id.eq.${id},and(entidad.eq.perfiles,entidad_id.eq.${id})`)
      .order("creado_en", { ascending: false }).limit(10),
    clienteServicio().auth.admin.getUserById(id),
  ]);
  if (!perfil) notFound();
  const esPropia = perfil.id === yo.id;
  const usuarioAuth = auth.data.user;
  const tieneContrasena = Boolean(usuarioAuth?.last_sign_in_at);

  return (
    <div className="grid gap-7">
      <nav aria-label="Ruta"><Link href="/admin/usuarios" className="enlace">← Usuarios</Link></nav>
      <CabeceraPanel titulo={perfil.nombre} bajada={perfil.correo}>
        <EtiquetaRol rol={perfil.rol} /> <EstadoCuenta activo={perfil.activo} />
      </CabeceraPanel>
      {esPropia && <Aviso>Es tu propia cuenta: puedes editar tu nombre y cargo, pero no tu rol ni desactivarla.</Aviso>}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel titulo="Datos de la cuenta" id="datos">
          <FormularioEditarUsuario esPropia={esPropia} espacios={(espacios ?? []) as OpcionEspacio[]}
            perfil={{ id: perfil.id, nombre: perfil.nombre, cargo: perfil.cargo, rol: perfil.rol, espacio_id: perfil.espacio_id }} />
        </Panel>

        <div className="grid gap-6">
          <Panel titulo="Resumen" id="resumen">
            <dl className="grid gap-3">
              {[
                ["Rama u organización", perfil.espacio?.nombre ?? perfil.espacio_id],
                ["Cuenta creada", fechaHora(perfil.creado_en)],
                ["Último inicio de sesión", fechaHora(usuarioAuth?.last_sign_in_at) ?? "Nunca"],
                ["Última actividad", fechaHora(perfil.ultima_actividad_en) ?? "Sin actividad"],
              ].map(([t, d]) => (
                <div key={t}>
                  <dt className="text-[0.9375rem] font-bold text-gris">{t}</dt>
                  <dd className="text-scout-oscuro">{d}</dd>
                </div>
              ))}
            </dl>
            {!tieneContrasena && perfil.activo && (
              <p className="mt-4 text-[0.9375rem] text-gris">Todavía no ha entrado: envíale o compártele un enlace de acceso.</p>
            )}
          </Panel>

          {perfil.activo && (
            <Panel titulo="Restablecer acceso" id="acceso">
              <AccesoCuenta id={perfil.id} correo={perfil.correo} />
            </Panel>
          )}

          {!esPropia && (
            <Panel titulo={perfil.activo ? "Desactivar cuenta" : "Activar cuenta"} id="estado">
              <BotonEstadoCuenta id={perfil.id} activo={perfil.activo} />
            </Panel>
          )}
        </div>
      </div>

      <Panel titulo="Actividad reciente" id="actividad">
        {!actividad?.length ? <EstadoVacio titulo="Sin actividad registrada" icono="actividad" /> : (
          <ol className="divide-y divide-borde">
            {actividad.map((a) => {
              const d = describirActividad(a);
              return (
                <li key={a.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
                  <p><strong className="text-scout-oscuro">{d.quien}</strong> {d.que}</p>
                  <time dateTime={a.creado_en} className="text-[0.9375rem] text-gris">{fechaHora(a.creado_en)}</time>
                </li>
              );
            })}
          </ol>
        )}
      </Panel>
    </div>
  );
}
