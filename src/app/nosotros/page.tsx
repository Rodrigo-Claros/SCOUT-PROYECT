import type { Metadata } from "next";
import Link from "next/link";
import { Cabecera, Seccion } from "@/components/ui";
import { getEstructura, getGrupos, getOrganizacion, getProgramas } from "@/lib/data";
import { formatFecha } from "@/lib/formato";

export const metadata: Metadata = { title: "Nosotros", description: "Quiénes somos, misión, Promesa y Ley Scout." };

export default function Nosotros() {
  const org = getOrganizacion();
  const { provincias, distritos } = getEstructura();
  const grupos = getGrupos();

  return (
    <>
      <Cabecera etiqueta="Nosotros" titulo={org.nombre} bajada={org.quienesSomos} />

      <Seccion>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-3xl bg-scout p-6 text-white sm:p-8">
            <h2 className="text-2xl font-extrabold">Misión</h2>
            <p className="mt-3 text-lg leading-relaxed">{org.mision}</p>
          </article>
          <article className="rounded-3xl border-2 border-scout p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold text-scout">Visión</h2>
            <p className="mt-3 text-lg leading-relaxed">{org.vision.texto ?? "Por confirmar: la visión se está actualizando."}</p>
          </article>
        </div>
      </Seccion>

      <Seccion titulo="La Promesa Scout" id="promesa">
        <blockquote className="rounded-3xl bg-scout-claro p-6 font-titulo text-xl font-bold leading-relaxed text-scout sm:p-10 sm:text-2xl">
          «{org.promesa}»
        </blockquote>
      </Seccion>

      <Seccion titulo="La Ley Scout" id="ley">
        <ol className="grid gap-3 sm:grid-cols-2">
          {org.leyScout.map((a) => (
            <li key={a.n} className="flex gap-4 rounded-2xl border border-black/10 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-scout font-titulo text-lg font-extrabold text-white" aria-hidden="true">
                {a.n}
              </span>
              <div>
                <h3 className="font-titulo font-bold"><span className="sr-only">Artículo {a.n}: </span>{a.titulo}</h3>
                <p className="mt-0.5 text-gris">{a.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </Seccion>

      <Seccion titulo="Cómo estamos organizados" id="estructura">
        <dl className="grid grid-cols-3 gap-3">
          {[[provincias.length, "provincias"], [distritos.length, "distritos"], [grupos.length, "grupos"]].map(([n, t]) => (
            <div key={t} className="flex flex-col-reverse rounded-2xl bg-scout-claro p-4 text-center">
              <dt className="text-sm font-semibold text-gris">{t}</dt>
              <dd className="font-titulo text-3xl font-extrabold text-scout">{n}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-gris">
          Símbolo nacional: {org.simbolos.simboloNacional}. {org.simbolos.marcaNacional}.
        </p>
      </Seccion>

      <Seccion titulo="Programas" id="programas" accion={{ texto: "Ver programas", href: "/programas" }}>
        <ul className="flex flex-wrap gap-2">
          {getProgramas().map((p) => (
            <li key={p.id} className="rounded-full bg-scout-claro px-4 py-2 font-semibold text-scout">{p.nombre}</li>
          ))}
        </ul>
      </Seccion>

      <Seccion titulo="Alianzas" id="alianzas">
        <div className="grid gap-3 md:grid-cols-2">
          {org.alianzas.map((a) => (
            <article key={a.nombre} className="rounded-2xl border border-black/10 p-5">
              <h3 className="font-titulo text-lg font-bold">{a.nombre}</h3>
              <p className="text-sm text-gris">Desde el {formatFecha(a.desde)}</p>
              <p className="mt-2">{a.descripcion}</p>
            </article>
          ))}
        </div>
      </Seccion>

      <Seccion titulo="Políticas institucionales" id="politicas">
        <ul className="space-y-2">
          {org.politicas.map((p) => <li key={p} className="flex gap-2"><span className="text-scout" aria-hidden="true">•</span>{p}</li>)}
        </ul>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link href="/espacio-seguro" className="btn bg-scout text-white hover:bg-scout-oscuro">Espacio seguro</Link>
          <Link href="/transparencia" className="btn border-2 border-scout text-scout hover:bg-scout-claro">Transparencia</Link>
        </div>
      </Seccion>
    </>
  );
}
