import type { Metadata } from "next";
import IconoRed from "@/components/IconoRed";
import { Cabecera, Seccion } from "@/components/ui";
import { getOrganizacion } from "@/lib/data";
import { NOMBRE_RED } from "@/lib/formato";

export const metadata: Metadata = { title: "Contacto", description: "Teléfono, correos, dirección y redes de la Oficina Scout Nacional." };

export default function Contacto() {
  const org = getOrganizacion();
  const c = org.contacto;
  const tel = c.telefono.replace(/[^+\d]/g, "");

  return (
    <>
      <Cabecera etiqueta="Contacto" titulo="Hablemos" bajada="Escríbenos o llámanos. Con gusto te ayudamos a encontrar tu grupo." />
      <Seccion>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="self-start rounded-lg bg-scout-claro p-6 sm:p-8">
            <h2 className="titulo-bloque text-[1.625rem]">Oficina Scout Nacional</h2>
            <address className="mt-4 space-y-3 not-italic">
              <p className="text-lg">{c.direccion}</p>
              {c.horarioAtencion && <p><strong>Horario:</strong> {c.horarioAtencion}</p>}
            </address>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href={`tel:${tel}`} className="btn btn-principal">Llamar al {c.telefono}</a>
              {c.whatsapp && (
                <a href={`https://wa.me/${c.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                  className="btn bg-[#1a7f3c] text-white hover:bg-[#146630]">
                  Escribir por WhatsApp<span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              )}
            </div>
            {c.mapa && (
              <a href={`https://www.openstreetmap.org/?mlat=${c.mapa.lat}&mlon=${c.mapa.lng}#map=17/${c.mapa.lat}/${c.mapa.lng}`}
                target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center font-bold text-scout underline">
                Ver en el mapa
              </a>
            )}
          </div>

          <div>
            <h2 className="titulo-bloque text-[1.625rem]">Correos</h2>
            <ul className="mt-4 divide-y divide-borde rounded-lg border border-borde">
              {c.correos.map((m) => (
                <li key={m.email} className="p-4">
                  <p className="font-semibold text-gris">{m.area}</p>
                  <a href={`mailto:${m.email}`} className="enlace break-all">
                    {m.email}
                  </a>
                </li>
              ))}
            </ul>

            <h2 className="mt-8 titulo-bloque text-[1.625rem]">Redes sociales</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {org.redes.map((r) => (
                <li key={r.red}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="btn btn-secundario">
                    <IconoRed red={r.red} />
                    {NOMBRE_RED[r.red] ?? r.red}
                    <span className="sr-only"> (se abre en otra pestaña)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Seccion>
    </>
  );
}
