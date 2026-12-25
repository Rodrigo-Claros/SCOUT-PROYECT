import type { Metadata } from "next";
import { Suspense } from "react";
import { Aviso } from "@/components/admin/ui";
import { FormularioIngreso } from "@/components/admin/FormulariosAcceso";
import { supabaseConfigurado } from "@/lib/supabase/config";
import TituloAcceso from "../TituloAcceso";

export const metadata: Metadata = { title: "Iniciar sesión" };

const MENSAJES: Record<string, { tono: "info" | "error" | "exito"; texto: string }> = {
  "cuenta-inactiva": { tono: "error", texto: "Tu cuenta no tiene acceso al panel o fue desactivada. Escribe al administrador nacional." },
  "sesion-cerrada": { tono: "exito", texto: "Cerraste sesión." },
  "sesion-vencida": { tono: "info", texto: "Tu sesión venció. Vuelve a iniciar sesión." },
};

// Solo el aviso depende de la dirección; el formulario es fijo para no perder lo que se escribe mientras carga.
async function AvisoIngreso({ searchParams }: { searchParams: PageProps<"/admin/ingresar">["searchParams"] }) {
  const { aviso } = await searchParams;
  const mensaje = typeof aviso === "string" ? MENSAJES[aviso] : undefined;
  return mensaje ? <div className="mb-5"><Aviso tono={mensaje.tono}>{mensaje.texto}</Aviso></div> : null;
}

export default function PaginaIngresar({ searchParams }: PageProps<"/admin/ingresar">) {
  return (
    <>
      <TituloAcceso titulo="Iniciar sesión" bajada="Usa el correo y la contraseña de tu cuenta del panel. Las cuentas las crea el administrador nacional." />
      {supabaseConfigurado() ? (
        <>
          <Suspense><AvisoIngreso searchParams={searchParams} /></Suspense>
          <FormularioIngreso />
        </>
      ) : (
        <Aviso tono="error" titulo="El panel no está configurado">
          Faltan las variables de entorno de Supabase. Revisa la sección «Panel administrativo» del README.
        </Aviso>
      )}
    </>
  );
}
