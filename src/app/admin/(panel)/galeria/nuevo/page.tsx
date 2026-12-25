import type { Metadata } from "next";
import Link from "next/link";
import { FormularioAlbum } from "@/components/admin/FormulariosContenido";
import { CabeceraPanel } from "@/components/admin/ui";
import { espaciosActivos } from "@/lib/admin/contenido";
import { puedePublicar } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";

export const metadata: Metadata = { title: "Nuevo álbum" };

export default async function NuevoAlbum() {
  const { supabase, perfil } = await exigirModulo("galeria");
  const esAdmin = puedePublicar(perfil);
  const [espacios, { data: eventos }] = await Promise.all([
    espaciosActivos(supabase),
    supabase.from("eventos").select("id, titulo, espacio_id, inicia_en").order("inicia_en", { ascending: false }).limit(200),
  ]);
  return (
    <div className="grid gap-7">
      <Link href="/admin/galeria" className="enlace w-fit"><span aria-hidden="true">←</span> Galería</Link>
      <CabeceraPanel titulo="Nuevo álbum" bajada="Un álbum por actividad. Después de crearlo podrás subir las fotos." />
      <FormularioAlbum inicial={{ espacio_id: perfil.espacio_id }} espacios={espacios} eventos={eventos ?? []} espacioFijo={!esAdmin} />
    </div>
  );
}
