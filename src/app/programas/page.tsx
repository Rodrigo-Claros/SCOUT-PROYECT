import type { Metadata } from "next";
import { Cabecera, Seccion } from "@/components/ui";
import { getProgramas } from "@/lib/data";

export const metadata: Metadata = { title: "Programas", description: "Programas mundiales y nacionales del movimiento scout." };

export default function Programas() {
  return (
    <>
      <Cabecera etiqueta="Programas" titulo="Programas para cambiar el mundo"
        bajada="Iniciativas mundiales y nacionales de servicio, ambiente, paz y participación juvenil." />
      <Seccion>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {getProgramas().map((p) => (
            <article key={p.id} className="flex flex-col rounded-2xl border border-black/10 p-5">
              <h2 className="font-titulo text-xl font-bold">{p.nombre}</h2>
              <p className="mt-2 text-gris">{p.descripcion}</p>
              {p.contacto && (
                <a href={`mailto:${p.contacto}`} className="mt-auto inline-flex min-h-11 items-center break-all pt-3 font-bold text-scout underline-offset-4 hover:underline">
                  {p.contacto}
                </a>
              )}
            </article>
          ))}
        </div>
      </Seccion>
    </>
  );
}
