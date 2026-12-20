import Link from "next/link";
import type { Navegacion, Organizacion } from "@/types";
import { NOMBRE_RED } from "@/lib/formato";
import Logo from "./Logo";
import IconoRed from "./IconoRed";

export default function PiePagina({ organizacion: org, navegacion }: { organizacion: Organizacion; navegacion: Navegacion }) {
  const c = org.contacto;
  return (
    <footer className="mt-16 bg-scout-oscuro text-white">
      <div className="contenedor grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo nombre={org.nombreCorto} claro />
          <p className="mt-4 font-titulo text-lg font-bold">«{org.lema}»</p>
          <p className="mt-2 text-sm text-white/80">{org.nombre} ({org.siglas})</p>
        </div>

        <div>
          <h2 className="font-titulo text-sm font-bold uppercase tracking-wider text-white/70">Contacto</h2>
          <address className="mt-3 space-y-2 not-italic">
            <p>{c.direccion}</p>
            <p>
              <a href={`tel:${c.telefono.replace(/[^+\d]/g, "")}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {c.telefono}
              </a>
            </p>
            {c.correos[0] && (
              <p>
                <a href={`mailto:${c.correos[0].email}`} className="inline-flex min-h-11 items-center break-all underline-offset-4 hover:underline">
                  {c.correos[0].email}
                </a>
              </p>
            )}
            {c.horarioAtencion && <p>{c.horarioAtencion}</p>}
          </address>
        </div>

        <div>
          <h2 className="font-titulo text-sm font-bold uppercase tracking-wider text-white/70">Explora</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
            {navegacion.principal.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{i.titulo}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-titulo text-sm font-bold uppercase tracking-wider text-white/70">Síguenos</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {org.redes.map((r) => (
              <li key={r.red}>
                <a href={r.url} target="_blank" rel="noopener noreferrer"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                  aria-label={`${NOMBRE_RED[r.red] ?? r.red} (se abre en otra pestaña)`}>
                  <IconoRed red={r.red} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="contenedor py-5 text-sm text-white/70">
          Prototipo del nuevo sitio · Datos tomados de {org.sitioActual.replace("https://", "")}
        </p>
      </div>
    </footer>
  );
}
