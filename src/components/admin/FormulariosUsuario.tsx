"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import {
  cambiarEstadoUsuario, crearUsuario, editarUsuario, enviarCorreoAcceso, generarEnlaceAcceso,
} from "@/app/admin/(panel)/usuarios/acciones";
import { sinEstado } from "@/lib/admin/formulario";
import { DATOS_ROL, ROLES, type Rol, type TipoEspacio } from "@/lib/admin/permisos";
import { Aviso } from "./ui";
import { BotonEnviar, Campo, Selector } from "./Campos";

export interface OpcionEspacio { id: string; nombre: string; tipo: TipoEspacio }

/** Rol (opciones con descripción) y, según el rol, la rama u organización. */
function RolYEspacio({ espacios, rol: rolInicial, espacio, errores, bloqueado = false }:
  { espacios: OpcionEspacio[]; rol?: string; espacio?: string; errores?: Record<string, string>; bloqueado?: boolean }) {
  const [rol, setRol] = useState<Rol | "">((ROLES as readonly string[]).includes(rolInicial ?? "") ? rolInicial as Rol : "");
  const id = useId();
  const tipo = rol ? DATOS_ROL[rol].tipoEspacio : null;
  const opciones = espacios.filter((e) => e.tipo === tipo);
  const etiquetaEspacio = tipo === "rama" ? "Rama" : tipo === "organizacion" ? "Organización" : "Espacio";

  return (
    <>
      <fieldset disabled={bloqueado} aria-describedby={errores?.rol ? `${id}-error-rol` : undefined}>
        <legend className="font-bold text-scout-oscuro">Rol</legend>
        {bloqueado && <p className="text-[0.9375rem] text-gris">No puedes cambiar tu propio rol.</p>}
        <div className="mt-2 grid gap-2">
          {ROLES.map((r) => (
            <label key={r} className={`flex cursor-pointer gap-3 rounded-md border p-3 ${rol === r ? "border-scout bg-scout-claro" : "border-borde bg-white"}`}>
              <input type="radio" name="rol" value={r} checked={rol === r} onChange={() => setRol(r)}
                className="mt-1 size-5 accent-scout" />
              <span>
                <span className="block font-bold text-scout-oscuro">{DATOS_ROL[r].nombre}</span>
                <span className="block text-[0.9375rem] text-gris">{DATOS_ROL[r].descripcion}</span>
              </span>
            </label>
          ))}
        </div>
        {errores?.rol && <p id={`${id}-error-rol`} className="mt-1 font-bold text-[#b42318]">{errores.rol}</p>}
      </fieldset>
      {bloqueado && <><input type="hidden" name="rol" value={rol} /><input type="hidden" name="espacio_id" value={espacio} /></>}
      {!bloqueado && (tipo === "nacional"
        ? <input type="hidden" name="espacio_id" value="nacional" />
        : (
          <Selector key={tipo ?? "ninguno"} nombre="espacio_id" etiqueta={etiquetaEspacio} disabled={!tipo}
            ayuda={tipo ? undefined : "Primero elige el rol."} vacio={tipo ? `Elige la ${etiquetaEspacio.toLowerCase()}` : "—"}
            defaultValue={opciones.some((o) => o.id === espacio) ? espacio : ""} error={errores?.espacio_id}
            opciones={opciones.map((o) => ({ valor: o.id, texto: o.nombre }))} />
        ))}
    </>
  );
}

/** Muestra una vez el enlace de acceso, con botón para copiarlo. */
export function EnlaceAcceso({ enlace }: { enlace: string }) {
  const [copiado, setCopiado] = useState(false);
  const id = useId();
  return (
    <div className="grid gap-2 rounded-md border border-borde bg-scout-claro p-4">
      <label htmlFor={id} className="font-bold text-scout-oscuro">Enlace de acceso de un solo uso</label>
      <p className="text-[0.9375rem] text-gris">
        Compártelo solo con esa persona, por un canal privado (WhatsApp, llamada o su correo). Sirve una vez y vence en una hora.
        Con él elige su contraseña.
      </p>
      <div className="flex flex-wrap gap-2">
        <input id={id} readOnly value={enlace} className="campo min-w-0 flex-1 font-mono text-sm" onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className="btn btn-secundario"
          onClick={async () => { await navigator.clipboard.writeText(enlace); setCopiado(true); }}>
          {copiado ? "Copiado" : "Copiar"}
        </button>
      </div>
      <p role="status" className="sr-only">{copiado ? "Enlace copiado" : ""}</p>
    </div>
  );
}

export function FormularioNuevoUsuario({ espacios }: { espacios: OpcionEspacio[] }) {
  const [estado, accion] = useActionState(crearUsuario, sinEstado);
  if (estado.ok) {
    return (
      <div className="grid gap-5">
        <Aviso tono="exito" titulo={estado.ok}>
          La cuenta todavía no tiene contraseña: la persona la crea con el enlace. También puedes enviarle el correo desde su ficha.
        </Aviso>
        {estado.enlace && <EnlaceAcceso enlace={estado.enlace} />}
        <div className="flex flex-wrap gap-3">
          {estado.valores?.id && <Link href={`/admin/usuarios/${estado.valores.id}`} className="btn btn-principal">Ver la ficha</Link>}
          <Link href="/admin/usuarios" className="btn btn-secundario">Volver a usuarios</Link>
        </div>
      </div>
    );
  }
  const v = estado.valores ?? {};
  return (
    <form action={accion} className="grid max-w-2xl gap-6" noValidate>
      {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
      <Campo nombre="nombre" etiqueta="Nombre completo" required autoComplete="off" defaultValue={v.nombre} error={estado.errores?.nombre} />
      <Campo nombre="correo" etiqueta="Correo electrónico" type="email" required autoComplete="off"
        ayuda="Con este correo inicia sesión y recupera su contraseña. Sirven cuentas de Outlook." defaultValue={v.correo} error={estado.errores?.correo} />
      <Campo nombre="cargo" etiqueta="Cargo (opcional)" autoComplete="off" placeholder="Por ejemplo: Comisionado de Caminantes"
        defaultValue={v.cargo} error={estado.errores?.cargo} />
      <RolYEspacio espacios={espacios} rol={v.rol} espacio={v.espacio_id} errores={estado.errores} />
      <div className="flex flex-wrap gap-3">
        <BotonEnviar pendiente="Creando…">Crear cuenta</BotonEnviar>
        <Link href="/admin/usuarios" className="btn btn-secundario">Cancelar</Link>
      </div>
    </form>
  );
}

export function FormularioEditarUsuario({ perfil, espacios, esPropia }: {
  perfil: { id: string; nombre: string; cargo: string | null; rol: Rol; espacio_id: string };
  espacios: OpcionEspacio[];
  esPropia: boolean;
}) {
  const [estado, accion] = useActionState(editarUsuario, sinEstado);
  const v = { ...perfil, cargo: perfil.cargo ?? "", ...estado.valores };
  return (
    <form action={accion} className="grid gap-6" noValidate>
      {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
      {estado.ok && <Aviso tono="exito">{estado.ok}</Aviso>}
      <input type="hidden" name="id" value={perfil.id} />
      <Campo nombre="nombre" etiqueta="Nombre completo" required defaultValue={v.nombre} error={estado.errores?.nombre} />
      <Campo nombre="cargo" etiqueta="Cargo (opcional)" defaultValue={v.cargo ?? ""} error={estado.errores?.cargo} />
      <RolYEspacio espacios={espacios} rol={v.rol} espacio={v.espacio_id} errores={estado.errores} bloqueado={esPropia} />
      <div><BotonEnviar>Guardar cambios</BotonEnviar></div>
    </form>
  );
}

export function BotonEstadoCuenta({ id, activo }: { id: string; activo: boolean }) {
  const [estado, accion] = useActionState(cambiarEstadoUsuario, sinEstado);
  return (
    <form action={accion} className="grid gap-3">
      {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
      {estado.ok && <Aviso tono="exito">{estado.ok}</Aviso>}
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="activar" value={activo ? "no" : "si"} />
      <p className="text-[0.9375rem] text-gris">
        {activo
          ? "Al desactivarla, la persona pierde el acceso de inmediato. Su contenido y su historial se conservan."
          : "Al activarla, la persona puede volver a iniciar sesión con su contraseña."}
      </p>
      <div>
        <BotonEnviar variante="secundario" pendiente={activo ? "Desactivando…" : "Activando…"}>
          {activo ? "Desactivar cuenta" : "Activar cuenta"}
        </BotonEnviar>
      </div>
    </form>
  );
}

export function AccesoCuenta({ id, correo }: { id: string; correo: string }) {
  const [correoEstado, enviar] = useActionState(enviarCorreoAcceso, sinEstado);
  const [enlaceEstado, generar] = useActionState(generarEnlaceAcceso, sinEstado);
  return (
    <div className="grid gap-4">
      <p className="text-[0.9375rem] text-gris">
        Si la persona olvidó su contraseña o nunca la creó, envíale un enlace. Su contraseña actual sigue valiendo hasta que elija una nueva.
      </p>
      <form action={enviar} className="grid gap-3">
        <input type="hidden" name="id" value={id} />
        {correoEstado.error && <Aviso tono="error">{correoEstado.error}</Aviso>}
        {correoEstado.ok && <Aviso tono="exito">{correoEstado.ok}</Aviso>}
        <div><BotonEnviar variante="secundario" pendiente="Enviando…">Enviar enlace a {correo}</BotonEnviar></div>
      </form>
      <form action={generar} className="grid gap-3">
        <input type="hidden" name="id" value={id} />
        {enlaceEstado.error && <Aviso tono="error">{enlaceEstado.error}</Aviso>}
        {enlaceEstado.enlace && <EnlaceAcceso enlace={enlaceEstado.enlace} />}
        <div><BotonEnviar variante="secundario" pendiente="Generando…">Generar enlace para compartir</BotonEnviar></div>
      </form>
    </div>
  );
}
