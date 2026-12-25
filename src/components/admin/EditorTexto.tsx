"use client";

import { useId, useRef, useState } from "react";
import TextoEnriquecido from "@/components/TextoEnriquecido";

// Editor del contenido de una publicación: un área de texto con botones de formato
// (escriben el Markdown limitado de lib/texto-enriquecido) y una pestaña de vista previa.

type Herramienta = { texto: string; etiqueta: string } & (
  | { tipo: "envolver"; antes: string; despues: string; ejemplo: string }
  | { tipo: "linea"; prefijo: string; ejemplo: string });

const HERRAMIENTAS: Herramienta[] = [
  { texto: "Título", etiqueta: "Título de sección", tipo: "linea", prefijo: "## ", ejemplo: "Título de la sección" },
  { texto: "Subtítulo", etiqueta: "Subtítulo", tipo: "linea", prefijo: "### ", ejemplo: "Subtítulo" },
  { texto: "N", etiqueta: "Negrita", tipo: "envolver", antes: "**", despues: "**", ejemplo: "texto importante" },
  { texto: "C", etiqueta: "Cursiva", tipo: "envolver", antes: "*", despues: "*", ejemplo: "texto en cursiva" },
  { texto: "• Lista", etiqueta: "Lista con viñetas", tipo: "linea", prefijo: "- ", ejemplo: "Elemento de la lista" },
  { texto: "1. Lista", etiqueta: "Lista numerada", tipo: "linea", prefijo: "1. ", ejemplo: "Primer paso" },
  { texto: "Cita", etiqueta: "Cita destacada", tipo: "linea", prefijo: "> ", ejemplo: "Texto citado" },
  { texto: "Enlace", etiqueta: "Enlace", tipo: "envolver", antes: "[", despues: "](https://)", ejemplo: "texto del enlace" },
];

export default function EditorTexto({ nombre, etiqueta, valor, error, ayuda }:
  { nombre: string; etiqueta: string; valor?: string | null; error?: string; ayuda?: string }) {
  const [texto, setTexto] = useState(valor ?? "");
  const [vista, setVista] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  const aplicar = (h: Herramienta) => {
    const el = area.current!;
    const [a, b] = [el.selectionStart, el.selectionEnd];
    const elegido = texto.slice(a, b);
    let nuevo: string, inicio: number, fin: number;
    if (h.tipo === "envolver") {
      const contenido = elegido || h.ejemplo;
      nuevo = texto.slice(0, a) + h.antes + contenido + h.despues + texto.slice(b);
      inicio = a + h.antes.length; fin = inicio + contenido.length;
    } else {
      const desde = texto.lastIndexOf("\n", a - 1) + 1; // inicio de la primera línea elegida
      const bloque = texto.slice(desde, b) || h.ejemplo;
      const conPrefijo = bloque.split("\n").map((l, i) => (h.prefijo === "1. " ? `${i + 1}. ` : h.prefijo) + l.replace(/^(#{2,3} |[-*] |\d+\. |> )/, "")).join("\n");
      const separador = desde > 0 && texto[desde - 2] !== "\n" ? "\n" : "";
      nuevo = texto.slice(0, desde) + separador + conPrefijo + texto.slice(Math.max(b, desde));
      inicio = desde + separador.length; fin = inicio + conPrefijo.length;
    }
    setTexto(nuevo);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(inicio, fin); });
  };

  const descripcion = [`${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label htmlFor={id} className="block font-bold text-scout-oscuro">{etiqueta}</label>
        <div role="group" aria-label="Modo del editor" className="flex gap-1">
          <button type="button" aria-pressed={!vista} onClick={() => setVista(false)} className="chip">Escribir</button>
          <button type="button" aria-pressed={vista} onClick={() => setVista(true)} className="chip">Vista previa</button>
        </div>
      </div>
      <p id={`${id}-ayuda`} className="mt-0.5 text-[0.9375rem] text-gris">
        {ayuda ?? "Usa los botones o escribe: ## Título, **negrita**, *cursiva*, - lista, > cita, [texto](https://…). Deja una línea en blanco entre párrafos."}
      </p>
      <div className={vista ? "hidden" : ""}>
        <div role="toolbar" aria-label="Formato" aria-controls={id} className="mt-2 flex flex-wrap gap-1 rounded-t-md border border-b-0 border-borde bg-neutro p-1.5">
          {HERRAMIENTAS.map((h) => (
            <button key={h.etiqueta} type="button" onClick={() => aplicar(h)} aria-label={h.etiqueta} title={h.etiqueta}
              className={`min-h-10 min-w-10 rounded-sm px-2.5 text-[0.9375rem] font-bold text-scout hover:bg-white ${h.texto === "N" ? "font-black" : ""} ${h.texto === "C" ? "italic" : ""}`}>
              {h.texto}
            </button>
          ))}
        </div>
        <textarea ref={area} id={id} name={nombre} value={texto} onChange={(e) => setTexto(e.target.value)} rows={16} maxLength={50000}
          aria-invalid={error ? true : undefined} aria-describedby={descripcion}
          className={`campo min-h-80 rounded-t-none py-3 font-mono text-base leading-relaxed ${error ? "border-[#b42318]!" : ""}`} />
      </div>
      {vista && (
        <div className="mt-2 min-h-80 rounded-md border border-borde bg-white p-5" aria-live="polite">
          {texto.trim() ? <TextoEnriquecido fuente={texto} /> : <p className="text-gris">Todavía no hay contenido.</p>}
        </div>
      )}
      {error && <p id={`${id}-error`} className="mt-1 font-bold text-[#b42318]">{error}</p>}
    </div>
  );
}
