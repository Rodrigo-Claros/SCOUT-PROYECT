import type { Metadata } from "next";
import Link from "next/link";
import { FormularioPublicacion } from "@/components/admin/FormulariosContenido";
import { CabeceraPanel } from "@/components/admin/ui";
import { espaciosActivos, fotosParaSelector } from "@/lib/admin/contenido";
import { puedePublicar } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";

export const metadata: Metadata = { title: "Nueva publicación" };

export default async function NuevaPublicacion() {
  const { supabase, perfil } = await exigirModulo("publicaciones");
  const esAdmin = puedePublicar(perfil);
  const [espacios, fotos] = await Promise.all([espaciosActivos(supabase), fotosParaSelector(supabase)]);
  return (
    <div className="grid gap-7">
      <Link href="/admin/publicaciones" className="enlace w-fit"><span aria-hidden="true">←</span> Publicaciones</Link>
      <CabeceraPanel titulo="Nueva publicación" bajada={esAdmin
        ? "Puedes guardarla como borrador, publicarla ahora o programarla con una fecha futura."
        : "Guárdala como borrador mientras la escribes. Cuando esté lista, envíala a revisión."} />
      <FormularioPublicacion inicial={{ espacio_id: perfil.espacio_id, categoria: "noticia" }} espacios={espacios} fotos={fotos}
        esAdmin={esAdmin} espacioFijo={!esAdmin} />
    </div>
  );
}
