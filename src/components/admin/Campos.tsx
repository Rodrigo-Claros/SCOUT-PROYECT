"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

// Controles de formulario accesibles: etiqueta visible, ayuda y error ligados con aria-describedby.

/**
 * React reinicia el formulario después de cada acción; las casillas y opciones controladas quedan
 * desmarcadas en pantalla aunque su estado no cambió. Esto las vuelve a dejar como dice el estado.
 */
function useRestaurarTrasReinicio(ref: React.RefObject<HTMLElement | null>, aplicar: (() => void) | null) {
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form || !aplicar) return;
    const alReiniciar = () => setTimeout(aplicar, 0); // el evento llega antes de que se apliquen los valores iniciales
    form.addEventListener("reset", alReiniciar);
    return () => form.removeEventListener("reset", alReiniciar);
  }, [ref, aplicar]);
}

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

interface PropsArea extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name"> {
  nombre: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
}

export function AreaTexto({ nombre, etiqueta, ayuda, error, className, ...resto }: PropsArea) {
  const id = useId();
  const descripcion = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block font-bold text-scout-oscuro">{etiqueta}</label>
      {ayuda && <p id={`${id}-ayuda`} className="mt-0.5 text-[0.9375rem] text-gris">{ayuda}</p>}
      <textarea id={id} name={nombre} rows={4} className={`campo mt-1.5 min-h-28 py-2.5 ${error ? "border-[#b42318]!" : ""}`}
        aria-invalid={error ? true : undefined} aria-describedby={descripcion} {...resto} />
      {error && <p id={`${id}-error`} className="mt-1 font-bold text-[#b42318]">{error}</p>}
    </div>
  );
}

/** Casilla con texto a la derecha y ayuda opcional. */
export function Casilla({ nombre, etiqueta, ayuda, error, ...resto }:
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "type"> & { nombre?: string; etiqueta: React.ReactNode; ayuda?: string; error?: string }) {
  const id = useId();
  // Controlada: React reinicia el formulario tras cada acción y eso puede desmarcar la casilla en el DOM
  // sin cambiar el estado. El valor que se envía sale de un campo oculto que siempre refleja el estado.
  const controlada = resto.checked !== undefined;
  const ref = useRef<HTMLInputElement>(null);
  const marcada = resto.checked;
  useRestaurarTrasReinicio(ref, controlada ? () => { if (ref.current) ref.current.checked = !!marcada; } : null);
  return (
    <div>
      {controlada && nombre && <input type="hidden" name={nombre} value={resto.checked ? "on" : ""} />}
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input ref={ref} id={id} name={controlada ? undefined : nombre} type="checkbox" className="mt-0.5 size-5 shrink-0 accent-scout"
          aria-describedby={[ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined} {...resto} />
        <span className="font-semibold text-scout-oscuro">{etiqueta}</span>
      </label>
      {ayuda && <p id={`${id}-ayuda`} className="ml-8 mt-0.5 text-[0.9375rem] text-gris">{ayuda}</p>}
      {error && <p id={`${id}-error`} className="ml-8 mt-1 font-bold text-[#b42318]">{error}</p>}
    </div>
  );
}

/** Pregunta de sí o no con radios (p. ej. «¿Aparecen menores identificables?»). */
export function SiNo({ nombre, pregunta, ayuda, error, valor, alCambiar }:
  { nombre?: string; pregunta: string; ayuda?: string; error?: string; valor?: "si" | "no" | ""; alCambiar?: (v: "si" | "no") => void }) {
  const id = useId();
  const ref = useRef<HTMLFieldSetElement>(null);
  useRestaurarTrasReinicio(ref, alCambiar ? () => {
    ref.current?.querySelectorAll<HTMLInputElement>("input[type=radio]").forEach((r) => { r.checked = r.value === valor; });
  } : null);
  return (
    <fieldset ref={ref} aria-describedby={[ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}>
      <legend className="font-bold text-scout-oscuro">{pregunta}</legend>
      {ayuda && <p id={`${id}-ayuda`} className="mt-0.5 text-[0.9375rem] text-gris">{ayuda}</p>}
      {alCambiar && nombre && <input type="hidden" name={nombre} value={valor ?? ""} />}
      <div className="mt-2 flex gap-3">
        {(["si", "no"] as const).map((v) => (
          <label key={v} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-borde bg-white px-4 has-checked:border-scout has-checked:bg-scout-claro">
            <input type="radio" name={alCambiar ? `${id}-opcion` : nombre} value={v} className="size-5 accent-scout"
              {...(alCambiar ? { checked: valor === v, onChange: () => alCambiar(v) } : { defaultChecked: valor === v })} />
            <span className="font-semibold">{v === "si" ? "Sí" : "No"}</span>
          </label>
        ))}
      </div>
      {error && <p id={`${id}-error`} className="mt-1 font-bold text-[#b42318]">{error}</p>}
    </fieldset>
  );
}
