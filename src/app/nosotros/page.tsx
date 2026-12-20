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
      <Cabecera etiqueta="Sobre nosotros" titulo={org.nombre} bajada={org.quienesSomos} />

      <section id="mision" aria-label="Misión y visión" className="sobre-morado bg-scout text-white">
        <div className="contenedor grid gap-x-20 gap-y-9 py-10 lg:grid-cols-[1.6fr_1fr] lg:py-18">
          <div>
            <h2 className="antetitulo font-sans text-sobre-morado">Misión</h2>
            <p className="mt-4 font-titulo text-[1.375rem] font-bold leading-[1.22] text-pretty font-stretch-[106%] lg:text-[2rem]">{org.mision}</p>
          </div>
          <div className="lg:border-l lg:border-white/35 lg:pl-10">
            <h2 className="antetitulo font-sans text-sobre-morado">Visión</h2>
            <p className="mt-4 text-lg lg:text-xl">{org.vision.texto ?? "Por confirmar: la Asociación está actualizando su visión."}</p>
          </div>
        </div>
      </section>

      <Seccion titulo="La Promesa Scout" id="promesa" etiqueta="El compromiso que nos une">
        <blockquote className="max-w-[26ch] font-titulo text-[1.625rem] font-bold leading-[1.17] text-scout text-pretty font-stretch-[108%] lg:text-[2.75rem]">
          «{org.promesa}»
        </blockquote>
      </Seccion>

      <Seccion titulo="La Ley Scout" id="ley" etiqueta="Diez artículos" fondo="lavanda">
        <ol className="grid gap-x-16 border-t-2 border-scout sm:grid-cols-2">
          {org.leyScout.map((a) => (
            <li key={a.n} className="flex gap-4 border-b border-borde py-5">
              <span className="w-10 shrink-0 font-titulo text-[1.75rem] font-extrabold leading-none text-scout-medio" aria-hidden="true">{a.n}</span>
              <div>
                <h3 className="titulo-bloque"><span className="sr-only">Artículo {a.n}: </span>{a.titulo}</h3>
                <p className="mt-1 text-gris">{a.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </Seccion>

      <Seccion titulo="Cómo estamos organizados" id="estructura" etiqueta="Organización institucional">
        <dl className="flex flex-wrap gap-x-16 gap-y-6 border-t-2 border-scout pt-6">
          {[[provincias.length, "provincias"], [distritos.length, "distritos"], [grupos.length, "grupos"]].map(([n, t]) => (
            <div key={t} className="flex flex-col-reverse">
              <dt className="text-gris">{t}</dt>
              <dd className="font-titulo text-5xl font-extrabold leading-none text-scout font-stretch-[115%] lg:text-6xl">{n}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-gris">
          Símbolo nacional: {org.simbolos.simboloNacional}. {org.simbolos.marcaNacional}.
        </p>
      </Seccion>

      <Seccion titulo="Programas" id="programas" fondo="lavanda" accion={{ texto: "Ver programas", href: "/programas" }}>
        <ul className="flex flex-wrap gap-2">
          {getProgramas().map((p) => (
            <li key={p.id} className="rounded-full bg-lavanda px-4 py-2 font-semibold text-scout">{p.nombre}</li>
          ))}
        </ul>
      </Seccion>

      <Seccion titulo="Alianzas" id="alianzas">
        <div className="grid gap-3 md:grid-cols-2">
          {org.alianzas.map((a) => (
            <article key={a.nombre} className="tarjeta p-6">
              <h3 className="titulo-bloque">{a.nombre}</h3>
              <p className="text-sm text-gris">Desde el {formatFecha(a.desde)}</p>
              <p className="mt-2">{a.descripcion}</p>
            </article>
          ))}
        </div>
      </Seccion>

      <Seccion titulo="Políticas institucionales" id="politicas" fondo="lavanda">
        <ul className="space-y-2">
          {org.politicas.map((p) => <li key={p} className="flex gap-2"><span className="text-scout" aria-hidden="true">•</span>{p}</li>)}
        </ul>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link href="/espacio-seguro" className="btn btn-principal">Espacio seguro</Link>
          <Link href="/transparencia" className="btn btn-secundario">Transparencia</Link>
        </div>
      </Seccion>
    </>
  );
}
