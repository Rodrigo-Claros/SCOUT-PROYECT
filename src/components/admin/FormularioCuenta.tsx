"use client";

import { useActionState } from "react";
import { cambiarContrasena } from "@/app/admin/(panel)/acciones";
import { sinEstado } from "@/lib/admin/formulario";
import { Aviso } from "./ui";
import { BotonEnviar, CampoContrasena } from "./Campos";

export default function FormularioCuenta() {
  const [estado, accion] = useActionState(cambiarContrasena, sinEstado);
  return (
    <form action={accion} className="grid max-w-lg gap-5" noValidate key={estado.ok}>
      {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
      {estado.ok && <Aviso tono="exito">{estado.ok}</Aviso>}
      <CampoContrasena nombre="actual" etiqueta="Contraseña actual" autoComplete="current-password" required error={estado.errores?.actual} />
      <CampoContrasena nombre="contrasena" etiqueta="Contraseña nueva" autoComplete="new-password" required
        ayuda="Al menos 10 caracteres, con mayúscula, minúscula y número." error={estado.errores?.contrasena} />
      <CampoContrasena nombre="confirmacion" etiqueta="Repite la contraseña nueva" autoComplete="new-password" required
        error={estado.errores?.confirmacion} />
      <div><BotonEnviar>Cambiar contraseña</BotonEnviar></div>
    </form>
  );
}
