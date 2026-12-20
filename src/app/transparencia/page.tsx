import type { Metadata } from "next";
import { BotonExterno, Cabecera, Etiqueta, Seccion } from "@/components/ui";
import { getDocumentos } from "@/lib/data";

export const metadata: Metadata = { title: "Transparencia", description: "Memorias de labores, estados financieros y rendición de cuentas." };

export default function Transparencia() {
  const docs = getDocumentos({ categoria: "transparencia" });
  const porAnio = Map.groupBy(docs, (d) => d.anio);
  const anios = [...porAnio.keys()].sort((a, b) => b - a);

  return (
    <>
      <Cabecera etiqueta="Transparencia" titulo="Rendición de cuentas"
        bajada="Memorias de labores, estados financieros y otros informes de la asociación." />
      <Seccion>
        <div className="space-y-8">
          {anios.map((anio) => (
            <section key={anio} aria-labelledby={`anio-${anio}`}>
              <h2 id={`anio-${anio}`} className="text-xl font-extrabold text-scout">{anio}</h2>
              <ul className="mt-3 divide-y divide-black/10 rounded-2xl border border-black/10">
                {porAnio.get(anio)!.map((d) => (
                  <li key={d.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="font-titulo font-bold">{d.titulo}</span>
                      {d.vigente && <span className="ml-2"><Etiqueta tono="ok">Más reciente</Etiqueta></span>}
                    </div>
                    <BotonExterno href={d.url} variante="secundario">Descargar PDF</BotonExterno>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Seccion>
    </>
  );
}
