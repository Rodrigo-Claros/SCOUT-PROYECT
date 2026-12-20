import type { Metadata } from "next";
import Link from "next/link";
import { BotonExterno, Cabecera, ListaPreguntas, Seccion } from "@/components/ui";
import { getCursos, getDocumentos, getFaq, getOrganizacion } from "@/lib/data";

export const metadata: Metadata = { title: "Espacio seguro", description: "Política A Salvo del Peligro y cómo reportar una situación." };

export default function EspacioSeguro() {
  const org = getOrganizacion();
  const politica = org.politicas.find((p) => p.startsWith("A Salvo del Peligro"));
  const obligatorios = getCursos().filter((c) => c.obligatorio);
  const docsSeguridad = getDocumentos({ categoria: "seguridad-y-salidas", soloVigentes: true });
  const osn = org.contacto.correos[0];
  const tel = org.contacto.telefono;

  return (
    <>
      <Cabecera etiqueta="Espacio seguro" titulo="A Salvo del Peligro"
        bajada="Cuidar a cada niña, niño y joven es lo primero. Así lo hacemos y así puedes ayudarnos." />

      <Seccion>
        <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="text-2xl font-extrabold">Nuestra política</h2>
            <p className="mt-3 text-lg">
              La asociación cuenta con la política <strong>{politica ?? "A Salvo del Peligro"}</strong>.
              {" "}{getFaq("seguridad")[0]?.respuesta}
            </p>
            <h3 className="mt-6 font-titulo text-lg font-bold">Cursos obligatorios para adultos</h3>
            <ul className="mt-3 space-y-2">
              {obligatorios.map((c) => (
                <li key={c.id} className="flex gap-3 rounded-xl bg-scout-claro p-3">
                  <span className="font-bold text-scout" aria-hidden="true">✓</span>
                  <span>{c.nombre}{c.otorga && <span className="block text-sm text-gris">{c.otorga}</span>}</span>
                </li>
              ))}
            </ul>
            <Link href="/adultos/cursos" className="inline-flex min-h-11 items-center pt-2 font-bold text-scout underline-offset-4 hover:underline">
              Ver la ruta de formación <span aria-hidden="true">&nbsp;→</span>
            </Link>
          </div>

          <aside aria-labelledby="reportar" className="self-start rounded-3xl bg-scout-oscuro p-6 text-white sm:p-8">
            <h2 id="reportar" className="text-2xl font-extrabold">¿Necesitas reportar una situación?</h2>
            <p className="mt-3 text-white/90">
              Si ves o vives algo que te preocupa, cuéntanoslo a la {osn.area}.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <a href={`tel:${tel.replace(/[^+\d]/g, "")}`} className="btn bg-white text-scout hover:bg-scout-claro">Llamar al {tel}</a>
              <a href={`mailto:${osn.email}?subject=Reporte%20A%20Salvo%20del%20Peligro`} className="btn border-2 border-white text-white hover:bg-white/15">
                Escribir a {osn.area}
              </a>
              {org.contacto.whatsapp && (
                <a href={`https://wa.me/${org.contacto.whatsapp.replace(/\D/g, "")}`} className="btn border-2 border-white text-white hover:bg-white/15">WhatsApp</a>
              )}
            </div>
            <p className="mt-4 text-sm text-white/80">Si hay un peligro inmediato, llama al 911.</p>
          </aside>
        </div>
      </Seccion>

      {docsSeguridad.length > 0 && (
        <Seccion titulo="Documentos de seguridad" id="documentos" accion={{ texto: "Ver biblioteca", href: "/documentos" }}>
          <ul className="divide-y divide-black/10 rounded-2xl border border-black/10">
            {docsSeguridad.map((d) => (
              <li key={d.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-titulo font-bold">{d.titulo}</span>
                <BotonExterno href={d.url} variante="secundario">Descargar PDF</BotonExterno>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      <Seccion titulo="Preguntas frecuentes" id="faq">
        <ListaPreguntas preguntas={getFaq("seguridad")} />
      </Seccion>
    </>
  );
}
