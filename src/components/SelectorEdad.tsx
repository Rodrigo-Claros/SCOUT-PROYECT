"use client";

import Link from "next/link";
import { useState } from "react";
import type { Rama } from "@/types";
import { ramaParaEdad, textoSobre } from "@/lib/formato";

export default function SelectorEdad({ ramas }: { ramas: Rama[] }) {
  const min = Math.min(...ramas.map((r) => r.edadMin));
  const max = Math.max(...ramas.map((r) => r.edadMax));
  const [edad, setEdad] = useState(min + 2);
  const rama = ramaParaEdad(ramas, edad);

  const cambiar = (n: number) => setEdad(Math.max(3, Math.min(99, n)));

  return (
    <div className="grid gap-6 rounded-3xl border border-black/10 bg-white p-5 sm:p-8 md:grid-cols-2 md:items-center">
      <div>
        <label htmlFor="edad" className="font-titulo text-lg font-bold">¿Cuántos años tiene quien se quiere unir?</label>
        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={() => cambiar(edad - 1)} aria-label="Restar un año"
            className="h-12 w-12 rounded-full border-2 border-scout text-2xl font-bold text-scout hover:bg-scout-claro">−</button>
          <input id="edad" type="number" inputMode="numeric" min={3} max={99} value={edad}
            onChange={(e) => cambiar(Number(e.target.value) || 0)}
            className="h-14 w-24 rounded-2xl border-2 border-black/15 text-center font-titulo text-3xl font-extrabold text-scout" />
          <button type="button" onClick={() => cambiar(edad + 1)} aria-label="Sumar un año"
            className="h-12 w-12 rounded-full border-2 border-scout text-2xl font-bold text-scout hover:bg-scout-claro">+</button>
          <span className="text-gris">años</span>
        </div>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Edades rápidas">
          {ramas.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => setEdad(r.edadMin)}
                className="min-h-11 rounded-full border border-black/15 px-4 text-sm font-semibold hover:border-scout hover:text-scout">
                {r.nombre}: {r.edadMin}–{r.edadMax}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div aria-live="polite">
        {rama ? (
          <div className="overflow-hidden rounded-2xl" style={{ backgroundColor: rama.color, color: textoSobre(rama.color) }}>
            <div className="p-6">
              <p className="font-semibold">Con {edad} años te corresponde</p>
              <p className="font-titulo text-4xl font-extrabold">{rama.nombre}</p>
              <p className="mt-1 font-semibold">{rama.miembros} · {rama.edadMin} a {rama.edadMax} años</p>
              {!rama.edadConfirmada && <p className="mt-2 text-sm font-semibold">Edades por confirmar con la oficina.</p>}
              <p className="mt-3">{rama.resumen}</p>
            </div>
            <Link href={`/ramas/${rama.id}`} className="flex min-h-12 items-center justify-between bg-black/10 px-6 font-bold hover:bg-black/20">
              Conoce {rama.nombre} <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : edad < min ? (
          <div className="rounded-2xl bg-scout-claro p-6">
            <p className="font-titulo text-2xl font-extrabold text-scout">Todavía no</p>
            <p className="mt-2">Las aventuras empiezan a los {min} años en la Manada. ¡Te esperamos!</p>
          </div>
        ) : (
          <div className="rounded-2xl bg-scout-claro p-6">
            <p className="font-titulo text-2xl font-extrabold text-scout">Súmate como adulto</p>
            <p className="mt-2">Después de los {max} años puedes servir como dirigente o voluntario en un grupo.</p>
            <Link href="/adultos" className="btn mt-4 bg-scout text-white hover:bg-scout-oscuro">Ser dirigente</Link>
          </div>
        )}
      </div>
    </div>
  );
}
