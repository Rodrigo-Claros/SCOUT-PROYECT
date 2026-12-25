import type { Metadata } from "next";
import { FormularioRecuperar } from "@/components/admin/FormulariosAcceso";
import TituloAcceso from "../TituloAcceso";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function PaginaRecuperar() {
  return (
    <>
      <TituloAcceso titulo="Recuperar contraseña"
        bajada="Escribe el correo de tu cuenta y te enviaremos un enlace para crear una contraseña nueva. El enlace sirve una vez y vence en una hora." />
      <FormularioRecuperar />
    </>
  );
}
