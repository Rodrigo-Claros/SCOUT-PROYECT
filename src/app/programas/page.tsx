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
            <article key={p.id} className="tarjeta flex flex-col p-6">
              <h2 className="titulo-bloque text-[1.375rem]">{p.nombre}</h2>
              <p className="mt-2 text-gris">{p.descripcion}</p>
              {p.contacto && (
                <a href={`mailto:${p.contacto}`} className="enlace mt-auto break-all pt-3">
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
