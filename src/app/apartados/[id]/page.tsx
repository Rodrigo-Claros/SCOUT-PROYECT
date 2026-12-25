import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LogoApartado, temaApartado } from "@/components/Apartado";
import { NoticiasEspacio } from "@/components/ContenidoEspacio";
import FotoGaleria from "@/components/FotoGaleria";
import Foto from "@/components/Foto";
import { Migas, TarjetaEvento } from "@/components/ui";
import { getFotosDestacadas, getProximosDelEspacio } from "@/lib/contenido";
import { getApartado, getApartados, getCategoriasEventos } from "@/lib/data";

// Contenido editable desde el panel: tras publicar o aprobar, la primera visita espera la versión
// nueva en vez de recibir una versión provisional mientras se regenera (Partial Prefetching).
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return getApartados().map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: PageProps<"/apartados/[id]">): Promise<Metadata> {
  const a = getApartado((await params).id);
  return a ? { title: a.nombre, description: a.resumen } : { title: "Apartado no encontrado" };
}

const NUEVA = <span className="sr-only"> (se abre en otra pestaña)</span>;
const FLECHA = <span aria-hidden="true"> ↗</span>;

function Encabezado({ id, antetitulo, titulo }: { id: string; antetitulo: string; titulo: string }) {
  return (
    <div>
      <p className="antetitulo text-(--ap-acento-texto)">{antetitulo}</p>
      <h2 id={id} className="titulo-seccion mt-3 text-(--ap-marca)">{titulo}</h2>
    </div>
  );
}

export default async function PaginaApartado({ params }: PageProps<"/apartados/[id]">) {
  const a = getApartado((await params).id);
  if (!a) notFound();
  const { quienes, iniciativas, galeria, identidad } = a;
  const tonos = ["bg-[#e6d9f2]", "bg-[#f8dcc8]"];
  // Lo que la organización publica desde el panel (el id del apartado es el de su espacio).
  const fotosPanel = await getFotosDestacadas(a.id, 5);
  const categoria = getCategoriasEventos().find((c) => c.id === "red-jovenes");
  const proximos = await getProximosDelEspacio(a.id);

  return (
    <div style={temaApartado(a.tema)}>
      <Migas ruta={[{ titulo: "Sobre nosotros", href: "/nosotros" }, { titulo: a.nombre }]} />

      {/* Portada */}
      <section aria-labelledby="apartado-titulo" className="sobre-morado mt-4 bg-(--ap-marca) text-white">
        <div className="contenedor grid items-center gap-x-14 gap-y-10 py-10 lg:grid-cols-[1.1fr_1fr] lg:py-18">
          <div className="flex flex-col items-start gap-4.5">
            <LogoApartado apartado={a} />
            <p className="antetitulo text-sobre-morado">{a.antetitulo}</p>
            <h1 id="apartado-titulo" className="titulo-display text-white">{a.nombre}</h1>
            {/* Naranja sobre morado (3,3:1): solo en texto de 24 px o más y en negrita. */}
            <p className="font-titulo text-[1.75rem] font-extrabold leading-tight text-(--ap-acento) font-stretch-[110%]">{a.lema}</p>
            <ul aria-label="Rasgos de la Red" className="flex flex-wrap gap-2">
              {a.etiquetas.map((e) => <li key={e} className="rounded-full border-[1.5px] border-white/60 px-3.5 py-1 text-[0.9375rem] font-bold">{e}</li>)}
            </ul>
            <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <a href={a.instagram.url} target="_blank" rel="noopener noreferrer" className="btn btn-grande bg-(--ap-acento) text-(--ap-sobre-acento) hover:brightness-105">
                {a.instagram.texto}{FLECHA}{NUEVA}
              </a>
              <a href={a.album.url} target="_blank" rel="noopener noreferrer" className="btn btn-grande btn-contorno">
                {a.album.texto}{FLECHA}{NUEVA}
              </a>
            </div>
          </div>
          <div className="relative h-75 sm:h-100 lg:h-120">
            <Foto foto={a.fotos.principal} describir tono={tonos[0]} preload sizes="(width >= 64rem) 40vw, 84vw"
              className="absolute right-0 top-0 h-[84%] w-[83%] rounded-lg text-right" />
            <Foto foto={a.fotos.secundaria} describir tono={tonos[1]} sizes="40vw"
              className="absolute bottom-0 left-0 h-1/2 w-[45%] rounded-lg border-8 border-(--ap-acento)" />
          </div>
        </div>
      </section>

      {/* Quiénes somos */}
      <section aria-labelledby="quienes" className="bg-white">
        <div className="contenedor grid gap-x-16 gap-y-8 py-10 lg:grid-cols-[1.3fr_1fr] lg:py-18">
          <div>
            <Encabezado id="quienes" antetitulo={quienes.antetitulo} titulo={quienes.titulo} />
            <p className="mt-5 max-w-[60ch] text-lg lg:text-xl">{quienes.texto}</p>
            <p className="mt-6 inline-flex rounded-full border-[1.5px] border-dashed border-(--ap-acento-texto) px-3.5 py-1 text-[0.9375rem] font-bold text-(--ap-acento-texto)">
              {quienes.pendiente}
            </p>
          </div>
          <aside aria-labelledby="antecedente" className="self-start border-l-4 border-(--ap-acento) bg-(--ap-suave) px-6 py-5">
            <h3 id="antecedente" className="titulo-bloque text-(--ap-secundario)">{quienes.antecedente.titulo}</h3>
            <p className="mt-2">{quienes.antecedente.texto}</p>
          </aside>
        </div>
      </section>

      {/* Iniciativas */}
      <section aria-labelledby="iniciativas" className="bg-(--ap-suave)">
        <div className="contenedor py-10 lg:py-18">
          <Encabezado id="iniciativas" antetitulo={iniciativas.antetitulo} titulo={iniciativas.titulo} />
          <ul className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-3">
            {iniciativas.items.map((i) => (
              <li key={i.titulo} className="border-t-4 border-(--ap-acento) pt-5">
                {/* #F2660F sobre este fondo da 2,9:1; la cifra usa el naranja para texto (4,8:1). */}
                <p aria-hidden="true" className="font-titulo text-6xl font-black leading-none text-(--ap-acento-texto) font-stretch-[115%]">{i.cifra}</p>
                <h3 className="titulo-bloque mt-4 text-2xl text-(--ap-secundario)">{i.titulo}</h3>
                <p className="mt-2 text-gris">{i.texto}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-[70ch] text-[0.9375rem] text-gris">{iniciativas.nota}</p>
        </div>
      </section>

      {/* Galería */}
      <section aria-labelledby="galeria" className="bg-white">
        <div className="contenedor py-10 lg:py-18">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <Encabezado id="galeria" antetitulo={galeria.antetitulo} titulo={galeria.titulo} />
            <a href={a.album.url} target="_blank" rel="noopener noreferrer" className="enlace text-(--ap-marca)">{galeria.enlace}{FLECHA}{NUEVA}</a>
          </div>
          <ul className="grid auto-rows-[8rem] grid-cols-2 gap-1.5 lg:auto-rows-[13.75rem] lg:grid-cols-4 lg:gap-2">
            {fotosPanel.length > 0 && fotosPanel.map((f, i) => (
              <li key={f.id} className={i === 0 ? "col-span-2 row-span-2" : ""}>
                <FotoGaleria imagen={f} sizes={i === 0 ? "50vw" : "25vw"} className="size-full rounded-sm" />
              </li>
            ))}
            {fotosPanel.length === 0 && a.fotos.galeria.map((f, i) => (
              <li key={f.etiqueta} className={`relative ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                <Foto foto={f} describir tono={tonos[i % 2]} sizes={i === 0 ? "50vw" : "25vw"} className="absolute inset-0 rounded-sm" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {proximos.length > 0 && (
        <section aria-labelledby="eventos-apartado" className="bg-(--ap-suave)">
          <div className="contenedor py-10 lg:py-18">
            <Encabezado id="eventos-apartado" antetitulo="Calendario" titulo="Próximas actividades" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {proximos.map((e) => <TarjetaEvento key={e.id} evento={e} categoria={categoria} conAnio />)}
            </div>
          </div>
        </section>
      )}

      <NoticiasEspacio espacioId={a.id} nombre={a.nombre} />

      {/* Identidad visual */}
      <section aria-labelledby="identidad" className="bg-(--ap-suave)">
        <div className="contenedor py-10 lg:py-18">
          <Encabezado id="identidad" antetitulo={identidad.antetitulo} titulo={identidad.titulo} />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {identidad.colores.map((c) => (
              <li key={c.hex} className="tarjeta overflow-hidden">
                <div aria-hidden="true" className="flex h-28 items-end p-4 font-titulo text-3xl font-extrabold" style={{ backgroundColor: c.hex, color: c.muestra }}>Aa</div>
                <div className="p-5">
                  <h3 className="titulo-bloque text-(--ap-secundario)">{c.nombre}</h3>
                  <p className="mt-0.5 font-mono text-[0.9375rem] font-semibold">{c.hex}</p>
                  <p className="mt-3 text-base">{c.uso}</p>
                  <p className="mt-2 text-[0.9375rem] text-gris">{c.contraste}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[0.9375rem] text-gris">{identidad.nota}</p>
        </div>
      </section>

      {/* Llamado */}
      <section aria-labelledby="llamado" className="bg-(--ap-acento) [&_:focus-visible]:outline-(--ap-sobre-acento)">
        <div className="contenedor flex flex-col items-start justify-between gap-6 py-10 sm:flex-row sm:items-center lg:py-14">
          <h2 id="llamado" className="titulo-seccion max-w-[20ch] text-(--ap-sobre-acento)">{a.llamado.titulo}</h2>
          <a href={a.instagram.url} target="_blank" rel="noopener noreferrer" className="btn btn-grande bg-(--ap-marca) text-white hover:brightness-110">
            {a.llamado.boton}{FLECHA}{NUEVA}
          </a>
        </div>
      </section>

      <p className="contenedor py-6 text-[0.9375rem] text-gris"><span className="font-bold">Fuentes:</span> {a.fuentes}</p>
    </div>
  );
}
