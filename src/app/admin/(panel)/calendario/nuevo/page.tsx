import type { Metadata } from "next";
import Link from "next/link";
import { FormularioEvento } from "@/components/admin/FormulariosContenido";
import { CabeceraPanel } from "@/components/admin/ui";
import { espaciosActivos, fotosParaSelector } from "@/lib/admin/contenido";
import { puedePublicar } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";

export const metadata: Metadata = { title: "Nuevo evento" };

export default async function NuevoEvento({ searchParams }: PageProps<"/admin/calendario/nuevo">) {
  const { supabase, perfil } = await exigirModulo("calendario");
  const esAdmin = puedePublicar(perfil);
  const [espacios, fotos] = await Promise.all([espaciosActivos(supabase), fotosParaSelector(supabase)]);
  const fecha = (await searchParams).fecha;
  const dia = typeof fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : "";
  return (
    <div className="grid gap-7">
      <Link href="/admin/calendario" className="enlace w-fit"><span aria-hidden="true">←</span> Calendario</Link>
      <CabeceraPanel titulo="Nuevo evento" bajada={esAdmin ? "Puedes guardarlo como borrador o publicarlo de una vez."
        : "Guárdalo como borrador o envíalo a revisión cuando esté completo."} />
      <FormularioEvento inicial={{ espacio_id: perfil.espacio_id, inicia_en: dia, termina_en: dia }} espacios={espacios} fotos={fotos}
        esAdmin={esAdmin} espacioFijo={!esAdmin} />
    </div>
  );
}
