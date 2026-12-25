"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { registrarSubida, subirFoto } from "@/app/admin/(panel)/galeria/acciones";
import { reducirImagen } from "@/lib/galeria/reducir";
import { SiNo } from "./Campos";
import { Aviso } from "./ui";

const MAXIMO_POR_TANDA = 40;
type Estado = "en-cola" | "subiendo" | "lista" | "error";
interface Archivo { clave: string; archivo: File; estado: Estado; mensaje?: string }

/** Subida de varias fotos a un álbum: el navegador las reduce y las manda de a una. */
export default function SubirFotos({ albumId, espacioId, tituloAlbum }: { albumId: string; espacioId: string; tituloAlbum: string }) {
  const router = useRouter();
  const id = useId();
  const [archivos, setArchivos] = useState<Archivo[]>([]);
  const [menores, setMenores] = useState<"si" | "no" | "">("");
  const [consentimiento, setConsentimiento] = useState(false);
  const [error, setError] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const listas = archivos.filter((a) => a.estado === "lista").length;

  const elegir = (lista: FileList | null) => {
    const nuevos = [...(lista ?? [])];
    const imagenes = nuevos.filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    setError(imagenes.length < nuevos.length ? "Se ignoraron archivos que no son fotos." : "");
    if (imagenes.length > MAXIMO_POR_TANDA) setError(`Sube como máximo ${MAXIMO_POR_TANDA} fotos por vez.`);
    setArchivos(imagenes.slice(0, MAXIMO_POR_TANDA).map((archivo, i) => ({ clave: `${archivo.name}-${i}`, archivo, estado: "en-cola" })));
  };

  const cambiar = (clave: string, estado: Estado, mensaje?: string) =>
    setArchivos((lista) => lista.map((a) => (a.clave === clave ? { ...a, estado, mensaje } : a)));

  async function subir(e: React.FormEvent) {
    e.preventDefault();
    if (!archivos.length) return setError("Elige al menos una foto.");
    if (!menores) return setError("Indica si aparecen menores identificables.");
    setError(""); setSubiendo(true);
    let n = 0, correctas = 0;
    for (const a of archivos) {
      n += 1;
      if (a.estado === "lista") continue;
      cambiar(a.clave, "subiendo");
      try {
        const datos = new FormData();
        datos.set("archivo", await reducirImagen(a.archivo), "foto.jpg");
        datos.set("album_id", albumId);
        datos.set("espacio_id", espacioId);
        datos.set("texto_alternativo", `${tituloAlbum} (foto ${n})`.slice(0, 300));
        datos.set("menores_identificables", menores);
        if (consentimiento) datos.set("consentimiento_confirmado", "on");
        const r = await subirFoto(datos);
        if (r.error) cambiar(a.clave, "error", r.error);
        else { cambiar(a.clave, "lista"); correctas += 1; }
      } catch (err) {
        cambiar(a.clave, "error", err instanceof Error ? err.message : "No se pudo subir.");
      }
    }
    if (correctas) await registrarSubida(correctas, albumId);
    setSubiendo(false);
    router.refresh();
  }

  const ETIQUETA: Record<Estado, string> = { "en-cola": "En espera", subiendo: "Subiendo…", lista: "Subida", error: "Error" };
  return (
    <form onSubmit={subir} className="tarjeta grid gap-5 p-5" aria-labelledby={`${id}-titulo`}>
      <div>
        <h2 id={`${id}-titulo`} className="titulo-bloque text-xl">Subir fotos</h2>
        <p className="mt-1 text-[0.9375rem] text-gris">
          JPG, PNG, WebP o HEIC, hasta {MAXIMO_POR_TANDA} por vez. Se reducen y se les quitan los datos de ubicación antes de guardarlas.
          Quedan <strong>pendientes de revisión</strong>: nadie las ve en el sitio hasta que el nivel nacional las aprueba.
        </p>
      </div>
      <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif" aria-label="Fotos"
        onChange={(e) => elegir(e.target.files)} disabled={subiendo}
        className="text-base file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-sm file:border-2 file:border-scout file:bg-white file:px-4 file:font-bold file:text-scout" />
      <SiNo pregunta="¿Aparecen niñas, niños o jóvenes que se puedan reconocer?" valor={menores} alCambiar={setMenores}
        ayuda="Si en alguna foto se reconoce a un menor, responde «Sí»." />
      {menores === "si" && (
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={consentimiento} onChange={(e) => setConsentimiento(e.target.checked)} className="mt-0.5 size-5 accent-scout" />
          <span className="font-semibold text-scout-oscuro">Sus familias firmaron la autorización de uso de imagen
            <span className="block font-normal text-gris">Sin autorización, las fotos no se pueden publicar.</span></span>
        </label>
      )}
      {error && <Aviso tono="error">{error}</Aviso>}
      {archivos.length > 0 && (
        <ul className="grid gap-1.5" aria-live="polite">
          {archivos.map((a) => (
            <li key={a.clave} className="flex flex-wrap items-center justify-between gap-2 rounded-sm bg-neutro px-3 py-2 text-[0.9375rem]">
              <span className="min-w-0 truncate">{a.archivo.name}</span>
              <span className={`font-bold ${a.estado === "error" ? "text-[#b42318]" : a.estado === "lista" ? "text-[#1f7a4a]" : "text-gris"}`}>
                {ETIQUETA[a.estado]}{a.mensaje && `: ${a.mensaje}`}
              </span>
            </li>
          ))}
        </ul>
      )}
      {!subiendo && listas > 0 && listas === archivos.length && <Aviso tono="exito">Se subieron {listas} fotos. Quedan pendientes de revisión.</Aviso>}
      <div>
        <button type="submit" disabled={subiendo || !archivos.length} className="btn btn-principal disabled:opacity-70">
          {subiendo ? `Subiendo ${archivos.filter((a) => a.estado === "lista" || a.estado === "error").length + 1} de ${archivos.length}…` : "Subir fotos"}
        </button>
      </div>
    </form>
  );
}
