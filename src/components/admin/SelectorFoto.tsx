"use client";

import { useId, useRef, useState } from "react";
import { subirFoto } from "@/app/admin/(panel)/galeria/acciones";
import type { EstadoFoto } from "@/lib/admin/permisos";
import { reducirImagen } from "@/lib/galeria/reducir";
import { SiNo } from "./Campos";
import { Aviso, ESTADOS_FOTO, Pastilla } from "./ui";

export interface OpcionFoto { id: string; mini: string | null; alt: string; estado: EstadoFoto; espacio: string }

/**
 * Imagen de portada (publicaciones) o del evento: se elige de la galería o se sube una nueva.
 * La foto nueva queda pendiente: no aparece en el sitio hasta que el nivel nacional la aprueba.
 * Los campos del diálogo no llevan «name»: no se envían con el formulario principal.
 */
export default function SelectorFoto({ nombre, etiqueta, fotos, valor, error }:
  { nombre: string; etiqueta: string; fotos: OpcionFoto[]; valor?: string | null; error?: string }) {
  const [lista, setLista] = useState(fotos);
  const [elegida, setElegida] = useState(valor ?? "");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [menores, setMenores] = useState<"si" | "no" | "">("");
  const [consentimiento, setConsentimiento] = useState(false);
  const [estado, setEstado] = useState<{ cargando?: boolean; error?: string }>({});
  const dialogo = useRef<HTMLDialogElement>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const id = useId();
  const actual = lista.find((f) => f.id === elegida);

  async function subir() {
    if (!archivo) return setEstado({ error: "Elige una foto." });
    if (alt.trim().length < 3) return setEstado({ error: "Describe la foto (texto alternativo)." });
    if (!menores) return setEstado({ error: "Indica si aparecen menores identificables." });
    const espacio = (raiz.current?.closest("form")?.elements.namedItem("espacio_id") as HTMLInputElement | null)?.value;
    if (!espacio) return setEstado({ error: "Primero elige la rama u organización del formulario." });
    setEstado({ cargando: true });
    try {
      const datos = new FormData();
      datos.set("archivo", await reducirImagen(archivo), "foto.jpg");
      datos.set("espacio_id", espacio);
      datos.set("texto_alternativo", alt.trim());
      datos.set("menores_identificables", menores);
      if (consentimiento) datos.set("consentimiento_confirmado", "on");
      const r = await subirFoto(datos);
      if (r.error || !r.foto) return setEstado({ error: r.error ?? "No se pudo subir la foto." });
      const nueva: OpcionFoto = { id: r.foto.id, mini: r.foto.mini, alt: r.foto.texto, estado: "pendiente", espacio };
      setLista([nueva, ...lista]);
      setElegida(nueva.id);
      setArchivo(null); setAlt(""); setMenores(""); setConsentimiento(false); setEstado({});
      dialogo.current?.close();
    } catch (e) {
      setEstado({ error: e instanceof Error ? e.message : "No se pudo subir la foto." });
    }
  }

  return (
    <div ref={raiz}>
      <p className="font-bold text-scout-oscuro" id={`${id}-etiqueta`}>{etiqueta}</p>
      <input type="hidden" name={nombre} value={elegida} />
      <div className="mt-1.5 flex flex-wrap items-center gap-4 rounded-md border border-borde bg-white p-3">
        {actual?.mini
          // eslint-disable-next-line @next/next/no-img-element -- miniatura firmada y temporal del panel
          ? <img src={actual.mini} alt={actual.alt} className="h-24 w-36 rounded-sm bg-lavanda object-cover" />
          : <span className="flex h-24 w-36 items-center justify-center rounded-sm bg-neutro text-center text-sm text-gris">Sin imagen</span>}
        <div className="grid gap-2">
          {actual && <span><Pastilla tono={ESTADOS_FOTO[actual.estado].tono}>{ESTADOS_FOTO[actual.estado].texto}</Pastilla></span>}
          {actual && actual.estado !== "aprobada" && (
            <span className="max-w-[40ch] text-[0.9375rem] text-gris">No se verá en el sitio hasta que el nivel nacional la apruebe.</span>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => dialogo.current?.showModal()} className="btn btn-secundario min-h-11">
              {actual ? "Cambiar imagen" : "Elegir o subir imagen"}
            </button>
            {actual && <button type="button" onClick={() => setElegida("")} className="btn btn-secundario min-h-11">Quitar</button>}
          </div>
        </div>
      </div>
      {error && <p className="mt-1 font-bold text-[#b42318]">{error}</p>}

      <dialog ref={dialogo} aria-labelledby={`${id}-titulo`}
        className="m-auto max-h-[90svh] w-[min(52rem,calc(100%-2rem))] overflow-y-auto rounded-lg bg-white p-0 shadow-xl backdrop:bg-scout-oscuro/60">
        <div className="grid gap-6 p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id={`${id}-titulo`} className="titulo-bloque text-2xl">{etiqueta}</h2>
            <button type="button" onClick={() => dialogo.current?.close()} className="btn btn-secundario min-h-11">Cerrar</button>
          </div>

          <section aria-labelledby={`${id}-subir`} className="grid gap-4 rounded-md bg-scout-claro p-4">
            <h3 id={`${id}-subir`} className="font-bold text-scout-oscuro">Subir una foto nueva</h3>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" aria-label="Archivo de la foto"
              onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} className="text-base file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-sm file:border-2 file:border-scout file:bg-white file:px-4 file:font-bold file:text-scout" />
            <label className="font-bold text-scout-oscuro">Texto alternativo
              <span className="block text-[0.9375rem] font-normal text-gris">Qué se ve en la foto, para quien no puede verla. Sin nombres completos de menores.</span>
              <input value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={300} className="campo mt-1.5" />
            </label>
            <SiNo pregunta="¿Aparecen niñas, niños o jóvenes que se puedan reconocer?" valor={menores} alCambiar={setMenores} />
            {menores === "si" && (
              <label className="flex items-start gap-3">
                <input type="checkbox" checked={consentimiento} onChange={(e) => setConsentimiento(e.target.checked)} className="mt-0.5 size-5 accent-scout" />
                <span className="font-semibold text-scout-oscuro">Sus familias firmaron la autorización de uso de imagen</span>
              </label>
            )}
            {estado.error && <Aviso tono="error">{estado.error}</Aviso>}
            <div><button type="button" onClick={subir} disabled={estado.cargando} className="btn btn-principal disabled:opacity-70">
              {estado.cargando ? "Subiendo…" : "Subir y usar esta foto"}
            </button></div>
          </section>

          <section aria-labelledby={`${id}-galeria`}>
            <h3 id={`${id}-galeria`} className="font-bold text-scout-oscuro">O elige una de la galería</h3>
            {lista.length === 0 && <p className="mt-2 text-gris">Todavía no hay fotos disponibles.</p>}
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {lista.map((f) => (
                <li key={f.id}>
                  <button type="button" aria-pressed={f.id === elegida} onClick={() => { setElegida(f.id); dialogo.current?.close(); }}
                    className={`block w-full overflow-hidden rounded-md border-3 text-left ${f.id === elegida ? "border-scout" : "border-transparent"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel */}
                    {f.mini ? <img src={f.mini} alt="" className="aspect-[4/3] w-full bg-lavanda object-cover" /> : <span className="block aspect-[4/3] bg-neutro" />}
                    <span className="block truncate px-1.5 py-1 text-sm">{f.alt}</span>
                    <span className="block px-1.5 pb-1.5"><Pastilla tono={ESTADOS_FOTO[f.estado].tono}>{ESTADOS_FOTO[f.estado].texto}</Pastilla></span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </dialog>
    </div>
  );
}
