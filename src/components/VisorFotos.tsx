"use client";

import { useRef, useState } from "react";
import type { ImagenPublica } from "@/types";
import FotoGaleria from "./FotoGaleria";
import Icono from "./Icono";

interface FotoVisor extends ImagenPublica { id: string; titulo: string | null; descripcion: string | null }

/** Cuadrícula de un álbum; al tocar una foto se abre grande en un diálogo con anterior y siguiente. */
export default function VisorFotos({ fotos }: { fotos: FotoVisor[] }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [actual, setActual] = useState(0);
  const f = fotos[actual];
  const abrir = (i: number) => { setActual(i); dialogo.current?.showModal(); };
  const mover = (paso: number) => setActual((i) => (i + paso + fotos.length) % fotos.length);

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {fotos.map((foto, i) => (
          <li key={foto.id}>
            <button type="button" onClick={() => abrir(i)} className="block w-full overflow-hidden rounded-sm focus-visible:outline-offset-2">
              <FotoGaleria imagen={{ ...foto, src: foto.mini }} sizes="(width >= 64rem) 25vw, 50vw" className="aspect-square w-full transition hover:scale-[1.02]" />
              <span className="sr-only">Ver en grande: {foto.alt}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialogo} aria-label="Foto en grande" onKeyDown={(e) => { if (e.key === "ArrowRight") mover(1); if (e.key === "ArrowLeft") mover(-1); }}
        className="m-auto max-h-svh w-full max-w-6xl bg-transparent p-3 backdrop:bg-black/85">
        {f && (
          <figure className="flex flex-col items-center gap-3 text-white">
            <FotoGaleria imagen={f} sizes="100vw" prioridad className="max-h-[78svh] w-auto rounded-sm object-contain" />
            <figcaption className="max-w-[70ch] text-center">
              {f.titulo && <strong className="block">{f.titulo}</strong>}
              {f.descripcion && <span className="block text-white/85">{f.descripcion}</span>}
              <span className="block text-sm text-white/70">{actual + 1} de {fotos.length}</span>
            </figcaption>
            <div className="flex gap-3">
              <button type="button" onClick={() => mover(-1)} className="btn btn-blanco min-h-11" aria-label="Foto anterior"><Icono nombre="izquierda" className="size-5" /></button>
              <button type="button" onClick={() => dialogo.current?.close()} className="btn btn-blanco min-h-11" autoFocus>Cerrar</button>
              <button type="button" onClick={() => mover(1)} className="btn btn-blanco min-h-11" aria-label="Foto siguiente"><Icono nombre="derecha" className="size-5" /></button>
            </div>
          </figure>
        )}
      </dialog>
    </>
  );
}
