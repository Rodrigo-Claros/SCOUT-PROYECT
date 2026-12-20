"use client";

import Link from "next/link";
import { useState } from "react";
import type { Rama, RamaId } from "@/types";
import { edadesRama, ramaParaEdad } from "@/lib/formato";
import type { InsigniaId } from "@/lib/insignias";
import Insignia from "./Insignia";

export default function SelectorEdad({ ramas, insignias }: { ramas: Rama[]; insignias: Record<RamaId, InsigniaId> }) {
  const min = Math.min(...ramas.map((r) => r.edadMin));
  const max = Math.max(...ramas.map((r) => r.edadMax));
  const [edad, setEdad] = useState(min + 2);
  const rama = ramaParaEdad(ramas, edad);

  const cambiar = (n: number) => setEdad(Math.max(3, Math.min(99, n)));
  const claseBoton = "size-12 rounded-sm border-2 border-scout bg-white text-2xl font-bold text-scout hover:bg-scout-claro";

  return (
    <div className="tarjeta grid gap-8 p-5 sm:p-8 md:grid-cols-2 md:items-center">
      <div>
        <label htmlFor="edad-cumplida" className="titulo-bloque">¿Cuántos años tiene quien se quiere unir?</label>
        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={() => cambiar(edad - 1)} aria-label="Restar un año" className={claseBoton}>−</button>
          <input id="edad-cumplida" type="number" inputMode="numeric" min={3} max={99} value={edad}
            onChange={(e) => cambiar(Number(e.target.value) || 0)}
            className="campo h-14 w-24 text-center font-titulo text-3xl font-extrabold text-scout-oscuro" />
          <button type="button" onClick={() => cambiar(edad + 1)} aria-label="Sumar un año" className={claseBoton}>+</button>
          <span className="text-gris">años</span>
        </div>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Edades rápidas">
          {ramas.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => setEdad(r.edadMin)} aria-pressed={rama?.id === r.id} className="chip">
                {r.nombre}: {r.edadMin}–{r.edadMax}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div aria-live="polite" className="sobre-morado rounded-lg bg-scout p-6 text-white sm:p-7">
        {rama ? (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sobre-morado">Con {edad} años te corresponde</p>
                <p className="font-titulo text-4xl font-extrabold font-stretch-[112%]">{rama.nombre}</p>
                <p className="mt-1 font-semibold">{edadesRama(rama)}</p>
              </div>
              <span className="flex size-18 shrink-0 items-center justify-center rounded-sm bg-white">
                <Insignia id={insignias[rama.id]} className="size-[85%] object-contain" />
              </span>
            </div>
            <p className="mt-4">{rama.resumen}</p>
            <Link href={`/ramas/${rama.id}`} className="btn btn-blanco mt-5">Conoce {rama.nombre} <span aria-hidden="true">→</span></Link>
          </>
        ) : edad < min ? (
          <>
            <p className="font-titulo text-3xl font-extrabold font-stretch-[112%]">Todavía no</p>
            <p className="mt-2">Las aventuras empiezan a los {min} años en la Manada. ¡Te esperamos!</p>
          </>
        ) : (
          <>
            <p className="font-titulo text-3xl font-extrabold font-stretch-[112%]">Súmate como adulto</p>
            <p className="mt-2">Después de los {max} años puedes servir como dirigente o voluntario en un grupo.</p>
            <Link href="/adultos/dirigencia" className="btn btn-blanco mt-5">Ser dirigente</Link>
          </>
        )}
      </div>
    </div>
  );
}
