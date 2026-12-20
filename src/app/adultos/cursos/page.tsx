import type { Metadata } from "next";
import DatosPago from "@/components/DatosPago";
import { Cabecera, Etiqueta, ListaPreguntas, Seccion } from "@/components/ui";
import { getCursos, getEstadisticas, getFaq, getOrganizacion } from "@/lib/data";
import type { Curso } from "@/types";

export const metadata: Metadata = { title: "Cursos para adultos", description: "Ruta de formación de adultos (MEAM): niveles, requisitos y pagos." };

const MODALIDAD: Record<string, string> = { virtual: "Virtual", presencial: "Presencial", mixta: "Mixta" };

export default function Cursos() {
  const cursos = getCursos();
  const ruta = cursos.filter((c) => c.nivel !== null);
  const obligatorios = cursos.filter((c) => c.obligatorio);
  const otros = cursos.filter((c) => c.nivel === null && !c.obligatorio);
  const est = getEstadisticas();

  return (
    <>
      <Cabecera etiqueta="Adultos" titulo="Ruta de formación"
        bajada={`Cursos para dirigentes y voluntarios. En ${est.anio}, ${est.adultosEnCursos} adultos participaron en cursos de formación.`} />

      <Seccion titulo="Cursos obligatorios" id="obligatorios">
        <p className="mb-4 max-w-2xl text-gris">Todo adulto que trabaja con niñas, niños y jóvenes debe aprobarlos.</p>
        <div className="grid gap-3 md:grid-cols-3">
          {obligatorios.map((c) => (
            <article key={c.id} className="rounded-2xl border-2 border-scout bg-scout-claro p-5">
              <Etiqueta tono="scout">Obligatorio</Etiqueta>
              <h3 className="mt-2 font-titulo text-lg font-bold">{c.nombre}</h3>
              <DetalleCurso curso={c} />
            </article>
          ))}
        </div>
      </Seccion>

      <Seccion titulo="Niveles de formación" id="ruta">
        <ol className="relative space-y-4 border-l-4 border-scout-claro pl-6 sm:pl-8">
          {ruta.map((c) => (
            <li key={c.id} className="relative">
              <span className="absolute -left-[2.6rem] flex h-11 w-11 items-center justify-center rounded-full bg-scout font-titulo text-lg font-extrabold text-white ring-4 ring-white sm:-left-[3.1rem]">
                {c.nivel}
              </span>
              <article className="rounded-2xl border border-black/10 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold uppercase tracking-wider text-scout">Nivel {c.nivel}</p>
                  {c.obligatorio && <Etiqueta tono="scout">Obligatorio</Etiqueta>}
                </div>
                <h3 className="mt-1 font-titulo text-lg font-bold">{c.nombre}</h3>
                <DetalleCurso curso={c} />
              </article>
            </li>
          ))}
        </ol>
      </Seccion>

      {otros.length > 0 && (
        <Seccion titulo="Otros cursos" id="otros">
          <div className="grid gap-3 md:grid-cols-2">
            {otros.map((c) => (
              <article key={c.id} className="rounded-2xl border border-black/10 p-5">
                <h3 className="font-titulo text-lg font-bold">{c.nombre}</h3>
                <DetalleCurso curso={c} />
              </article>
            ))}
          </div>
        </Seccion>
      )}

      <Seccion titulo="Cómo pagar un curso" id="pagos">
        <DatosPago pagos={getOrganizacion().pagos} />
      </Seccion>

      <Seccion titulo="Preguntas frecuentes" id="faq">
        <ListaPreguntas preguntas={getFaq("adultos")} />
      </Seccion>
    </>
  );
}

function DetalleCurso({ curso: c }: { curso: Curso }) {
  const datos = [
    c.modalidad && `Modalidad: ${MODALIDAD[c.modalidad]}`,
    c.otorga && `Otorga: ${c.otorga}`,
    c.participantes2025 !== null && `${c.participantes2025} participantes en 2025`,
  ].filter(Boolean);
  return (
    <>
      {datos.length > 0 && (
        <ul className="mt-2 space-y-0.5 text-gris">{datos.map((d) => <li key={String(d)}>{d}</li>)}</ul>
      )}
      {c.requisitos.length > 0 && (
        <p className="mt-2 text-sm"><strong>Requisitos:</strong> {c.requisitos.join(" · ")}</p>
      )}
    </>
  );
}
