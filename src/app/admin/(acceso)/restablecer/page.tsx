import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularioContrasena } from "@/components/admin/FormulariosAcceso";
import { exigirSesion } from "@/lib/admin/sesion";
import TituloAcceso from "../TituloAcceso";

export const metadata: Metadata = { title: "Elegir contraseña" };

async function Contenido() {
  const { perfil } = await exigirSesion();
  return (
    <>
      <TituloAcceso titulo="Elige tu contraseña" bajada={`Cuenta: ${perfil.correo}`} />
      <FormularioContrasena />
    </>
  );
}

export default function PaginaRestablecer() {
  return <Suspense fallback={<TituloAcceso titulo="Elige tu contraseña" />}><Contenido /></Suspense>;
}
