import type { Metadata } from "next";
import Link from "next/link";
import { FormularioNuevoUsuario, type OpcionEspacio } from "@/components/admin/FormulariosUsuario";
import { CabeceraPanel } from "@/components/admin/ui";
import { exigirModulo } from "@/lib/admin/sesion";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function PaginaNuevoUsuario() {
  const { supabase } = await exigirModulo("usuarios");
  const { data: espacios } = await supabase.from("espacios").select("id, nombre, tipo").eq("activo", true).order("nombre");
  return (
    <div className="grid gap-7">
      <nav aria-label="Ruta"><Link href="/admin/usuarios" className="enlace">← Usuarios</Link></nav>
      <CabeceraPanel titulo="Crear cuenta"
        bajada="La persona recibirá un enlace de un solo uso para elegir su contraseña. Nadie más la conoce, ni siquiera el administrador." />
      <div className="tarjeta p-5 lg:p-8">
        <FormularioNuevoUsuario espacios={(espacios ?? []) as OpcionEspacio[]} />
      </div>
    </div>
  );
}
