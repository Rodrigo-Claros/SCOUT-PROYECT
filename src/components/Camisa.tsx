"use client";

import { useState } from "react";
import type { RamaId, UniformeRama } from "@/types";
import type { InsigniaId } from "@/lib/insignias";
import Insignia from "./Insignia";

export type ColorVaal = "amarillo" | "verde" | "azul" | "rojo";

const RANGO: Record<RamaId, { nombre: string; compromiso: string }> = {
  manada: { nombre: "Rango Responsable de Manada", compromiso: "Compromiso de Manada" },
  scouts: { nombre: "Rango Responsable de Unidad Scout", compromiso: "Compromiso de Unidad Scout" },
  caminantes: { nombre: "Rango Responsable de Comunidad", compromiso: "Compromiso de Caminantes" },
  rovers: { nombre: "Rango Consejero de Clan Rover", compromiso: "Compromiso de Rovers" },
};
const ZONAS = ["Pecho derecho", "Pecho izquierdo", "Hombros", "Manga derecha", "Manga izquierda"] as const;
type Zona = (typeof ZONAS)[number];

/** x, y (centro) y ancho en unidades del dibujo: 760 × 520. */
interface Pieza { id: string; zona: Zona; nombre: string; nota: string; img?: InsigniaId; x: number; y: number; w: number; giro?: number; muestra?: string }

function piezasDe(rama: RamaId, u: UniformeRama, dirigente: boolean, etapa: number, vaal: ColorVaal, cinta: boolean): Pieza[] {
  const DER = 325, IZQ = 435;
  const mayor = rama === "caminantes" || rama === "rovers";
  const e = u.etapas[etapa];
  const ixBalam = rama === "caminantes" && etapa === 3;
  const p: Pieza[] = [];

  if (!dirigente) {
    p.push({ id: "earth", zona: "Pecho derecho", nombre: "Earth Tribe", nota: "Sobre la cinta de matrícula", img: "earth-tribe", x: mayor ? 312 : DER, y: 124, w: 22 });
    if (mayor) p.push({ id: "sdm", zona: "Pecho derecho", nombre: "Scouts del Mundo", nota: "Sobre la matrícula (si la obtuvo)", img: "scouts-del-mundo", x: 338, y: 124, w: 22 });
  }
  p.push(
    { id: "matricula", zona: "Pecho derecho", nombre: "Matrícula anual", nota: "Una por año; la vencida se retira", img: "matricula", x: DER, y: 147, w: 48 },
    { id: "marca", zona: "Pecho derecho", nombre: "Cinta Marca Nacional", nota: "8 × 3 cm, sobre la bolsa", img: "marca-nacional", x: DER, y: 166, w: 48 },
    { id: "cruz", zona: "Pecho derecho", nombre: "Cruz de Santiago", nota: "En la bolsa derecha", img: "cruz-santiago", x: DER, y: 234, w: 24 },
    { id: "flor", zona: "Pecho izquierdo", nombre: "Flor de Lis Mundial", nota: mayor && !dirigente ? "O insignia Mensajeros de la Paz" : "4 cm, sobre la bolsa izquierda", img: "flor-de-lis", x: IZQ, y: 116, w: 20 },
  );
  if (dirigente) {
    p.push({ id: "etica", zona: "Pecho izquierdo", nombre: "Insignia de Ética", nota: "Bajo la Flor de Lis", img: "etica", x: IZQ, y: 150, w: 30 });
  } else if (e.insignia && !ixBalam) {
    const bp = rama === "rovers" && etapa === 4;
    p.push({
      id: "progresion", zona: "Pecho izquierdo", nombre: bp ? e.nombre : `Progresión: ${e.nombre}`, img: e.insignia, x: IZQ, y: 147, w: rama === "rovers" ? 26 : 24,
      nota: bp ? "Condecoración; sustituye a las de progresión" : rama === "rovers" ? "Anillo de progresión" : "Sobre la bolsa izquierda",
    });
  }
  p.push(
    { id: "compromiso", zona: "Pecho izquierdo", nombre: RANGO[rama].compromiso, nota: "En la bolsa izquierda, desde la promesa", img: u.insignia, x: IZQ, y: 238, w: 34 },
    { id: "depto", zona: "Manga derecha", nombre: "Departamento y número de grupo", nota: "Dos dedos bajo la costura del hombro", img: "departamento", x: 85, y: 150, w: 62 },
  );
  if (dirigente) {
    p.push(
      { id: "rango", zona: "Manga izquierda", nombre: RANGO[rama].nombre, nota: "Hombrera izquierda", img: `rango-${rama}`, x: 675, y: 66, w: 20 },
      { id: "region", zona: "Manga izquierda", nombre: "Región Interamericana", nota: "Todos los adultos", img: "region-interamericana-manga", x: 675, y: 160, w: 40 },
    );
    return p;
  }

  if (rama !== "manada") p.push({ id: "servicio", zona: "Manga derecha", nombre: "Servicio a la comunidad", nota: "Bajo el número de grupo", img: "servicio-comunidad", x: 85, y: 204, w: 22 });
  if (rama === "rovers") {
    // Cuatro dibujos (dos por hombro), una sola entrada en la lista.
    for (const [x, y, giro] of [[85, 68, 0], [300, 61, 71], [460, 61, -71], [675, 68, 0]]) {
      p.push({ id: "charreteras", zona: "Hombros", nombre: "Charreteras", nota: "Abotonadas en ambas hombreras", img: "charretera", x, y, w: 13, giro });
    }
  }
  if (cinta && u.cinta) p.push({ id: "cinta", zona: "Manga izquierda", nombre: `Cinta de rango (${u.cinta})`, nota: "Hombrera izquierda", img: "rango-seisenero", x: 675, y: 56, w: 18 });
  if (ixBalam) {
    p.push({ id: "progresion", zona: "Manga izquierda", nombre: e.nombre, nota: "Sustituye a las demás insignias de progresión", img: e.insignia!, x: 675, y: 160, w: 46 });
  } else {
    p.push({ id: "vaal", zona: "Manga izquierda", nombre: `Vida al Aire Libre · fondo ${vaal}`, nota: "Inclinada hacia la izquierda", img: `vaal-${vaal}`, x: mayor ? 675 : 655, y: 160, w: 30, giro: -12 });
    if (rama === "manada") p.push({ id: "especialidades", zona: "Manga izquierda", nombre: "Especialidades", nota: "Cuatro piezas que forman un círculo", img: "especialidades-manada", x: 698, y: 160, w: 32 });
    if (rama === "scouts") p.push({ id: "especialidades", zona: "Manga izquierda", nombre: "Especialidades", nota: "Hasta cinco en la manga", img: "especialidad-scouts", x: 698, y: 160, w: 22 });
  }
  if (rama === "manada") p.push({ id: "seisena", zona: "Manga izquierda", nombre: "Cinta de seisena", nota: "Color de la seisena (ejemplo: gris)", muestra: "#8a8a8a", x: 675, y: 82, w: 20 });
  if (rama === "scouts") p.push({ id: "patrulla", zona: "Manga izquierda", nombre: "Cintas de patrulla", nota: "Hasta 3 colores (ejemplo)", muestra: "linear-gradient(90deg,#1c5b33 33%,#ffffff 33% 66%,#b3261e 66%)", x: 675, y: 114, w: 20 });
  return p;
}

const RESALTE = "outline-3 outline-offset-2 outline-white";

export default function Camisa({ rama, uniforme, dirigente = false, etapa = 0, vaal = "amarillo", cinta = false }:
  { rama: RamaId; uniforme: UniformeRama; dirigente?: boolean; etapa?: number; vaal?: ColorVaal; cinta?: boolean }) {
  const [resaltada, setResaltada] = useState<string | null>(null);
  const piezas = piezasDe(rama, uniforme, dirigente, etapa, vaal, cinta);
  const lista = piezas.filter((p, i) => piezas.findIndex((q) => q.id === p.id) === i);

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
      <figure className="lg:sticky lg:top-24">
        <div className="relative aspect-[760/520] w-full overflow-hidden rounded-lg bg-scout-claro">
          <DibujoCamisa />
          {piezas.map((p, i) => {
            const estilo = {
              left: `${(p.x / 760) * 100}%`, top: `${(p.y / 520) * 100}%`, width: `${(p.w / 760) * 100}%`,
              transform: `translate(-50%, -50%) rotate(${p.giro ?? 0}deg)`,
            };
            const clase = `absolute rounded-[2px] ${resaltada === p.id ? `z-10 ${RESALTE}` : ""}`;
            return p.img
              ? <Insignia key={`${p.id}-${i}`} id={p.img} className={`${clase} h-auto`} style={estilo} />
              : <span key={p.id} aria-hidden="true" className={clase} style={{ ...estilo, height: p.id === "patrulla" ? "9%" : "4.4%", background: p.muestra }} />;
          })}
        </div>
        <figcaption className="mt-2.5 text-sm text-gris">
          Ilustración orientativa con las insignias del Manual del Uniforme Scout (ASES, 2022). Tamaños ampliados para facilitar la lectura; posición y colores oficiales según el manual.
        </figcaption>
      </figure>

      <div>
        <h3 className="titulo-bloque">Insignias en la camisa</h3>
        {ZONAS.filter((z) => lista.some((p) => p.zona === z)).map((z) => (
          <section key={z} className="mt-3.5" aria-label={z}>
            <h4 className="pb-1 font-sans text-sm font-bold uppercase tracking-[0.08em] text-scout-medio">{z}</h4>
            <ul>
              {lista.filter((p) => p.zona === z).map((p) => {
                const activa = resaltada === p.id;
                return (
                  <li key={p.id}>
                    <button type="button" aria-pressed={activa} onClick={() => setResaltada(activa ? null : p.id)}
                      className={`flex min-h-11 w-full items-center gap-2.5 rounded-sm px-2 py-1.5 text-left leading-tight ${activa ? "bg-lavanda" : "hover:bg-scout-claro"}`}>
                      <span className="flex size-8 shrink-0 items-center justify-center">
                        {p.img
                          ? <Insignia id={p.img} className="max-h-8 w-auto max-w-8 object-contain" />
                          : <span className="h-5.5 w-4.5 border border-gris" style={{ background: p.muestra }} />}
                      </span>
                      <span>
                        <span className="block text-[0.9375rem] font-bold">{p.nombre}</span>
                        <span className="text-sm text-gris">{p.nota}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function Manga({ x, texto }: { x: number; texto: string }) {
  return (
    <g transform={`translate(${x},0)`}>
      <path d="M30,80 L140,80 L148,505 L22,505 Z" fill="#2C66AD" />
      <path d="M45,72 Q85,40 125,72 L132,418 Q85,430 38,418 Z" fill="#3D80CF" />
      <path d="M38,400 Q85,412 132,400 L132,418 Q85,430 38,418 Z" fill="#336FB8" />
      <path d="M58,90 Q85,70 112,90" stroke="#2C66AD" strokeWidth="2" fill="none" />
      <path d="M73,44 L97,44 L99,96 L71,96 Z" fill="#4A8BD6" stroke="#2C66AD" strokeWidth="1.5" />
      <circle cx="85" cy="88" r="3" fill="#2C66AD" />
      <text x="85" y="470" textAnchor="middle" fontSize="15" fontWeight="700" fill="#FFFFFF">{texto}</text>
    </g>
  );
}

function DibujoCamisa() {
  const borde = { stroke: "#2C66AD", strokeWidth: 1.5 };
  return (
    <svg viewBox="0 0 760 520" className="absolute inset-0 size-full" aria-hidden="true">
      <Manga x={0} texto="Manga derecha" />
      <g transform="translate(190,0)">
        <path d="M160,40 L60,72 L18,190 L64,206 L80,160 L84,505 L296,505 L300,160 L316,206 L362,190 L320,72 L220,40 Q190,58 160,40 Z" fill="#3D80CF" />
        <path d="M18,190 L64,206 L66,196 L22,180 Z M362,190 L316,206 L314,196 L358,180 Z" fill="#336FB8" />
        <path d="M80,160 L84,505 M300,160 L296,505" stroke="#2C66AD" strokeWidth="2" />
        <path d="M150,47 L70,74 L73,86 L153,59 Z M230,47 L310,74 L307,86 L227,59 Z" fill="#4A8BD6" {...borde} />
        <path d="M156,26 Q190,46 224,26 L222,40 Q190,58 158,40 Z" fill="#336FB8" />
        <path d="M160,40 Q190,58 220,40 Q190,66 160,40 Z" fill="#244F87" />
        <rect x="182" y="56" width="16" height="449" fill="#3A7AC6" {...borde} />
        {[92, 150, 210, 270, 330, 390, 450].map((y) => <circle key={y} cx="190" cy={y} r="3.5" fill="#2C66AD" />)}
        {[104, 214].map((x) => (
          <g key={x} transform={`translate(${x},0)`}>
            <rect y="186" width="62" height="86" rx="3" fill="#3A7AC6" {...borde} />
            <path d="M-2,178 L64,178 L64,200 L31,206 L-2,200 Z" fill="#4A8BD6" {...borde} />
            <circle cx="31" cy="198" r="3" fill="#2C66AD" />
          </g>
        ))}
        <text x="190" y="500" textAnchor="middle" fontSize="15" fontWeight="700" fill="#FFFFFF">Frente</text>
      </g>
      <Manga x={590} texto="Manga izquierda" />
    </svg>
  );
}
