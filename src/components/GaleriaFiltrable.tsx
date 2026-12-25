"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { formatFecha } from "@/lib/formato";
import type { ImagenPublica } from "@/types";
import FotoGaleria from "./FotoGaleria";

export interface ResumenAlbum {
  id: string; titulo: string; fecha: string; espacioId: string; espacioNombre: string;
  evento: { id: string; titulo: string } | null; portada: ImagenPublica; cantidad: number;
}

const sinSuscripcion = () => () => {};
const espacioDeLaDireccion = () => new URLSearchParams(window.location.search).get("espacio") ?? "";

/** Álbumes con filtros por rama u organización, evento y año (en el navegador: la página sigue en caché). */
export default function GaleriaFiltrable({ albumes }: { albumes: ResumenAlbum[] }) {
  // /galeria?espacio=rovers llega desde la página de cada rama.
  const inicial = useSyncExternalStore(sinSuscripcion, espacioDeLaDireccion, () => "");
  const [elegido, setEspacio] = useState<string | null>(null);
  const espacio = elegido ?? inicial;
  const [evento, setEvento] = useState("");
  const [anio, setAnio] = useState("");

  const espacios = useMemo(() => [...new Map(albumes.map((a) => [a.espacioId, a.espacioNombre]))], [albumes]);
  const eventos = useMemo(() => [...new Map(albumes.filter((a) => a.evento).map((a) => [a.evento!.id, a.evento!.titulo]))], [albumes]);
  const anios = useMemo(() => [...new Set(albumes.map((a) => a.fecha.slice(0, 4)))].sort().reverse(), [albumes]);
  const visibles = albumes.filter((a) => (!espacio || a.espacioId === espacio) && (!evento || a.evento?.id === evento)
    && (!anio || a.fecha.startsWith(anio)));

  const selector = "campo mt-1.5";
  return (
    <>
      <div className="tarjeta grid gap-4 p-4 sm:grid-cols-3">
        <label className="font-bold text-scout-oscuro">Rama u organización
          <select value={espacio} onChange={(e) => setEspacio(e.target.value)} className={selector}>
            <option value="">Todas</option>
            {espacios.map(([id, nombre]) => <option key={id} value={id}>{nombre}</option>)}
          </select>
        </label>
        <label className="font-bold text-scout-oscuro">Evento
          <select value={evento} onChange={(e) => setEvento(e.target.value)} className={selector}>
            <option value="">Todos</option>
            {eventos.map(([id, titulo]) => <option key={id} value={id}>{titulo}</option>)}
          </select>
        </label>
        <label className="font-bold text-scout-oscuro">Año
          <select value={anio} onChange={(e) => setAnio(e.target.value)} className={selector}>
            <option value="">Todos</option>
            {anios.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
      </div>
      <p className="mt-5 font-semibold" aria-live="polite">{visibles.length} {visibles.length === 1 ? "álbum" : "álbumes"}</p>
      {visibles.length === 0 && <p className="tarjeta mt-4 p-5">No hay álbumes con esos filtros.</p>}
      <ul className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {visibles.map((a) => (
          <li key={a.id} className="tarjeta overflow-hidden">
            <Link href={`/galeria/${a.id}`} className="group block">
              <FotoGaleria imagen={a.portada} sizes="(width >= 80rem) 33vw, (width >= 40rem) 50vw, 100vw" className="aspect-[4/3] w-full" />
              <span className="block p-5">
                <span className="block text-sm font-bold uppercase tracking-[0.04em] text-scout-medio">{a.espacioNombre} · {formatFecha(a.fecha)}</span>
                <span className="titulo-bloque mt-1.5 block group-hover:underline">{a.titulo}</span>
                <span className="mt-1 block text-base text-gris">{a.cantidad} {a.cantidad === 1 ? "foto" : "fotos"}{a.evento && ` · ${a.evento.titulo}`}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
