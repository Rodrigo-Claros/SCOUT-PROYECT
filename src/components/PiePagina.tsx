import Link from "next/link";
import type { Navegacion, Organizacion } from "@/types";
import { NOMBRE_RED } from "@/lib/formato";
import IconoRed from "./IconoRed";
import { Emblema } from "./Logo";

export default function PiePagina({ organizacion: org, navegacion }: { organizacion: Organizacion; navegacion: Navegacion }) {
  const c = org.contacto;
  const enlace = "inline-flex min-h-9 items-center gap-2 underline underline-offset-4 hover:text-white";
  return (
    <footer className="sobre-morado bg-scout-oscuro text-base text-[#d9ccf0]">
      <div className="contenedor grid gap-10 pb-10 pt-14 sm:grid-cols-2 lg:grid-cols-4 lg:pt-18">
        <div className="flex flex-col items-start gap-4">
          <Emblema className="size-19" />
          <p className="font-titulo text-[1.375rem] font-extrabold leading-[1.1] text-white font-stretch-[112%]">{org.nombre}</p>
          <p className="font-titulo font-bold uppercase tracking-widest text-[#c9b8ea] font-stretch-[112%]">Vive la aventura</p>
        </div>

        <div>
          <h2 className="font-sans text-base font-bold text-white">Contacto</h2>
          <address className="mt-2 not-italic">
            <p className="py-1.5">{c.direccion}</p>
            <p><a href={`tel:${c.telefono.replace(/[^+\d]/g, "")}`} className={enlace}>{c.telefono}</a></p>
            {c.correos[0] && <p><a href={`mailto:${c.correos[0].email}`} className={`${enlace} break-all`}>{c.correos[0].email}</a></p>}
            {c.horarioAtencion && <p className="py-1.5">{c.horarioAtencion}</p>}
          </address>
        </div>

        <div>
          <h2 className="font-sans text-base font-bold text-white">El portal</h2>
          <ul className="mt-2">
            {navegacion.principal.flatMap((i) => i.href === "/noticias" ? [i, { titulo: "Galería", href: "/galeria" }] : [i]).map((i) => (
              <li key={i.href}><Link href={i.href} className={enlace}>{i.titulo}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-base font-bold text-white">Síguenos</h2>
          <ul className="mt-2">
            {org.redes.map((r) => (
              <li key={r.red}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className={enlace}>
                  <IconoRed red={r.red} className="size-4.5" />
                  {NOMBRE_RED[r.red] ?? r.red}
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="contenedor flex flex-wrap justify-between gap-x-7 gap-y-2 py-6 text-[0.9375rem] text-[#c9b8ea]">
          <p>© {org.nombre}</p>
          <p>Prototipo del nuevo portal · Datos tomados de {org.sitioActual.replace("https://", "")}</p>
        </div>
      </div>
    </footer>
  );
}
