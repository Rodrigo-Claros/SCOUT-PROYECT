"use client";

import { useState } from "react";
import type { Rama, RamaId, Uniforme, UniformeRama } from "@/types";
import Camisa, { type ColorVaal } from "./Camisa";
import Insignia from "./Insignia";

const VAAL: Record<ColorVaal, string> = { amarillo: "#f2c230", verde: "#3c9a3c", azul: "#2a5cc8", rojo: "#c8302a" };
const claseOpcion = (activa: boolean) =>
  `flex min-h-12 items-center gap-2.5 rounded-sm border-2 py-1 pl-1.5 pr-3 text-[0.9375rem] font-bold hover:border-scout ${
    activa ? "border-scout bg-lavanda text-scout-oscuro" : "border-borde bg-white"}`;

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 font-bold">{titulo}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/** Camisa de una rama: quién la porta, etapa y fondo de Vida al Aire Libre. */
export function UniformeDeRama({ rama, uniforme: u }: { rama: RamaId; uniforme: UniformeRama }) {
  const [dirigente, setDirigente] = useState(false);
  const [etapa, setEtapa] = useState(0);
  const [vaal, setVaal] = useState<ColorVaal>("amarillo");
  const [cinta, setCinta] = useState(false);
  const ixBalam = rama === "caminantes" && etapa === 3;

  return (
    <>
      <div className="mb-7 flex flex-wrap items-start gap-x-10 gap-y-6">
        <Grupo titulo="Camisa de">
          <div className="inline-flex overflow-hidden rounded-sm border-2 border-scout">
            {[false, true].map((d) => (
              <button key={String(d)} type="button" aria-pressed={dirigente === d} onClick={() => setDirigente(d)}
                className={`min-h-11 px-4.5 text-base font-bold -outline-offset-4 ${dirigente === d ? "bg-scout text-white focus-visible:outline-white" : "bg-white text-scout"}`}>
                {d ? "Dirigente" : "Educando"}
              </button>
            ))}
          </div>
        </Grupo>
        {!dirigente && (
          <Grupo titulo="Etapa de progresión">
            {u.etapas.map((e, i) => (
              <button key={e.nombre} type="button" aria-pressed={etapa === i} onClick={() => setEtapa(i)} className={claseOpcion(etapa === i)}>
                <span className="flex size-9 items-center justify-center rounded-[3px] bg-scout-claro">
                  {e.insignia && <Insignia id={e.insignia} className="size-8.5 object-contain" />}
                </span>
                {e.nombre}
              </button>
            ))}
          </Grupo>
        )}
        {!dirigente && !ixBalam && (
          <Grupo titulo="Vida al Aire Libre">
            {(Object.keys(VAAL) as ColorVaal[]).map((c) => (
              <button key={c} type="button" aria-pressed={vaal === c} aria-label={`Fondo ${c}`} title={`Fondo ${c}`} onClick={() => setVaal(c)}
                className={`size-12 rounded-full border-3 bg-white p-0.75 hover:border-scout ${vaal === c ? "border-scout" : "border-borde"}`}>
                <span className="block size-full rounded-full" style={{ backgroundColor: VAAL[c] }} />
              </button>
            ))}
          </Grupo>
        )}
        {!dirigente && u.cinta && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 self-end font-bold">
            <input type="checkbox" checked={cinta} onChange={(e) => setCinta(e.target.checked)} className="size-5.5 accent-scout" />
            Mostrar cinta de {u.cinta}
          </label>
        )}
      </div>
      <div className="tarjeta p-3 sm:p-6">
        <Camisa rama={rama} uniforme={u} dirigente={dirigente} etapa={etapa} vaal={vaal} cinta={cinta} />
      </div>
    </>
  );
}

/** Camisa del dirigente: cambia según la rama en la que sirve. */
export function UniformeDeDirigencia({ ramas, uniformes }: { ramas: Pick<Rama, "id" | "nombre">[]; uniformes: Uniforme["ramas"] }) {
  const [rama, setRama] = useState<RamaId>("manada");
  return (
    <>
      <div className="mb-7">
        <Grupo titulo="Rama en la que sirve">
          {ramas.map((r) => (
            <button key={r.id} type="button" aria-pressed={rama === r.id} onClick={() => setRama(r.id)} className={claseOpcion(rama === r.id)}>
              <Insignia id={uniformes[r.id].insignia} className="size-9.5 object-contain" />
              {r.nombre}
            </button>
          ))}
        </Grupo>
      </div>
      <div className="tarjeta p-3 sm:p-6">
        <Camisa rama={rama} uniforme={uniformes[rama]} dirigente />
      </div>
    </>
  );
}
