"use client";

import Link from "next/link";
import { useActionState } from "react";
import { confirmarEnlace, guardarContrasena, iniciarSesion, solicitarRecuperacion } from "@/app/admin/(acceso)/acciones";
import { sinEstado } from "@/lib/admin/formulario";
import { Aviso } from "./ui";
import { BotonEnviar, Campo, CampoContrasena } from "./Campos";

const AYUDA_CONTRASENA = "Al menos 10 caracteres, con mayúscula, minúscula y número.";

export function FormularioIngreso() {
  const [estado, accion] = useActionState(iniciarSesion, sinEstado);
  return (
    <form action={accion} className="grid gap-5" noValidate>
      {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
      <Campo nombre="correo" etiqueta="Correo electrónico" type="email" autoComplete="username" required
        defaultValue={estado.valores?.correo} error={estado.errores?.correo} />
      <CampoContrasena nombre="contrasena" etiqueta="Contraseña" autoComplete="current-password" required
        error={estado.errores?.contrasena} />
      <BotonEnviar pendiente="Entrando…" className="btn-grande w-full">Iniciar sesión</BotonEnviar>
      <Link href="/admin/recuperar" className="enlace justify-self-start">¿Olvidaste tu contraseña?</Link>
    </form>
  );
}

export function FormularioRecuperar() {
  const [estado, accion] = useActionState(solicitarRecuperacion, sinEstado);
  if (estado.ok) {
    return (
      <div className="grid gap-5">
        <Aviso tono="exito" titulo="Revisa tu correo">{estado.ok}</Aviso>
        <Link href="/admin/ingresar" className="btn btn-secundario">Volver a iniciar sesión</Link>
      </div>
    );
  }
  return (
    <form action={accion} className="grid gap-5" noValidate>
      {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
      <Campo nombre="correo" etiqueta="Correo de tu cuenta" type="email" autoComplete="username" required
        defaultValue={estado.valores?.correo} error={estado.errores?.correo} />
      <BotonEnviar pendiente="Enviando…" className="btn-grande w-full">Enviar enlace</BotonEnviar>
      <Link href="/admin/ingresar" className="enlace justify-self-start">Volver a iniciar sesión</Link>
    </form>
  );
}

export function FormularioConfirmar({ tokenHash, tipo }: { tokenHash: string; tipo: string }) {
  const [estado, accion] = useActionState(confirmarEnlace, sinEstado);
  return (
    <form action={accion} className="grid gap-5">
      {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
      <input type="hidden" name="token_hash" value={tokenHash} />
      <input type="hidden" name="type" value={tipo} />
      <BotonEnviar pendiente="Verificando…" className="btn-grande w-full">Continuar</BotonEnviar>
    </form>
  );
}

export function FormularioContrasena() {
  const [estado, accion] = useActionState(guardarContrasena, sinEstado);
  return (
    <form action={accion} className="grid gap-5" noValidate>
      {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
      <CampoContrasena nombre="contrasena" etiqueta="Contraseña nueva" autoComplete="new-password" required
        ayuda={AYUDA_CONTRASENA} error={estado.errores?.contrasena} />
      <CampoContrasena nombre="confirmacion" etiqueta="Repite la contraseña" autoComplete="new-password" required
        error={estado.errores?.confirmacion} />
      <BotonEnviar className="btn-grande w-full">Guardar contraseña</BotonEnviar>
    </form>
  );
}
