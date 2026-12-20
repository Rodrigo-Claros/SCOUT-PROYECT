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
          <div className="rounded-3xl bg-scout-claro p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold">Oficina Scout Nacional</h2>
            <address className="mt-4 space-y-3 not-italic">
              <p className="text-lg">{c.direccion}</p>
              {c.horarioAtencion && <p><strong>Horario:</strong> {c.horarioAtencion}</p>}
            </address>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href={`tel:${tel}`} className="btn bg-scout text-white hover:bg-scout-oscuro">Llamar al {c.telefono}</a>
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
            <h2 className="text-2xl font-extrabold">Correos</h2>
            <ul className="mt-4 divide-y divide-black/10 rounded-2xl border border-black/10">
              {c.correos.map((m) => (
                <li key={m.email} className="p-4">
                  <p className="font-semibold text-gris">{m.area}</p>
                  <a href={`mailto:${m.email}`} className="inline-flex min-h-11 items-center break-all font-bold text-scout underline-offset-4 hover:underline">
                    {m.email}
                  </a>
                </li>
              ))}
            </ul>

            <h2 className="mt-8 text-2xl font-extrabold">Redes sociales</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {org.redes.map((r) => (
                <li key={r.red}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="btn border-2 border-scout text-scout hover:bg-scout-claro">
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
