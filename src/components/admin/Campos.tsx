"use client";

import { useId, useState } from "react";
import { useFormStatus } from "react-dom";

// Controles de formulario accesibles: etiqueta visible, ayuda y error ligados con aria-describedby.

interface PropsCampo extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "name"> {
  nombre: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  /** Control extra junto a la etiqueta (p. ej. «Mostrar» en contraseñas). */
  extra?: React.ReactNode;
}

export function Campo({ nombre, etiqueta, ayuda, error, className, extra, ...resto }: PropsCampo) {
  const id = useId();
  const descripcion = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={id} className="block font-bold text-scout-oscuro">{etiqueta}</label>
        {extra}
      </div>
      {ayuda && <p id={`${id}-ayuda`} className="mt-0.5 text-[0.9375rem] text-gris">{ayuda}</p>}
      <input id={id} name={nombre} className={`campo mt-1.5 ${error ? "border-[#b42318]!" : ""}`}
        aria-invalid={error ? true : undefined} aria-describedby={descripcion} {...resto} />
      {error && <p id={`${id}-error`} className="mt-1 font-bold text-[#b42318]">{error}</p>}
    </div>
  );
}

export function CampoContrasena(props: PropsCampo) {
  const [visible, setVisible] = useState(false);
  return (
    <Campo {...props} type={visible ? "text" : "password"} extra={
      <button type="button" onClick={() => setVisible((v) => !v)} aria-pressed={visible}
        className="-my-2 min-h-11 rounded-sm px-2 text-[0.9375rem] font-bold text-scout underline-offset-4 hover:underline">
        {visible ? "Ocultar" : "Mostrar"}<span className="sr-only"> contraseña</span>
      </button>
    } />
  );
}

interface PropsSelector extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name"> {
  nombre: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  opciones: { valor: string; texto: string }[];
  vacio?: string;
}

export function Selector({ nombre, etiqueta, ayuda, error, opciones, vacio, className, ...resto }: PropsSelector) {
  const id = useId();
  const descripcion = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block font-bold text-scout-oscuro">{etiqueta}</label>
      {ayuda && <p id={`${id}-ayuda`} className="mt-0.5 text-[0.9375rem] text-gris">{ayuda}</p>}
      <select id={id} name={nombre} className={`campo mt-1.5 ${error ? "border-[#b42318]!" : ""}`}
        aria-invalid={error ? true : undefined} aria-describedby={descripcion} {...resto}>
        {vacio !== undefined && <option value="">{vacio}</option>}
        {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
      </select>
      {error && <p id={`${id}-error`} className="mt-1 font-bold text-[#b42318]">{error}</p>}
    </div>
  );
}

/** Botón de envío que se desactiva mientras el servidor responde. */
export function BotonEnviar({ children, pendiente = "Guardando…", variante = "principal", className = "" }:
  { children: React.ReactNode; pendiente?: string; variante?: "principal" | "secundario"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending}
      className={`btn btn-${variante} disabled:cursor-wait disabled:opacity-70 ${className}`}>
      {pending ? pendiente : children}
    </button>
  );
}
