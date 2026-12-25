import Link from "next/link";
import Biblioteca from "@/components/Biblioteca";
import Certificados from "@/components/Certificados";
import CursosDestacados from "@/components/CursosDestacados";
import EnlaceNoticia from "@/components/EnlaceNoticia";
import EventosDestacados from "@/components/EventosDestacados";
import { TarjetaApartado } from "@/components/Apartado";
import Foto from "@/components/Foto";
import FotoGaleria from "@/components/FotoGaleria";
import Icono, { CirculoIcono, type NombreIcono } from "@/components/Icono";
import { Seccion, TarjetaRama } from "@/components/ui";
import {
  getApartados, getCategoriasDocumentos, getCertificados, getCursos, getDocumentos, getEstadisticas, getFoto, getMenuRamas, getOrganizacion,
} from "@/lib/data";
import { getFotosDestacadas, getNoticiasSitio } from "@/lib/contenido";
import { formatFecha, resumenLegible, TIPO_NOTICIA as TIPO } from "@/lib/formato";

const ACCESOS: { para: string; titulo: string; href: string; icono: NombreIcono }[] = [
  { para: "Familias y jóvenes", titulo: "Cómo inscribirse", href: "/unete", icono: "inscripcion" },
  { para: "Scouts y dirigentes", titulo: "Cursos y certificados", href: "/adultos/cursos", icono: "cursos" },
  { para: "Para todos", titulo: "Próximos eventos", href: "#calendario", icono: "calendario" },
  { para: "Dirigentes", titulo: "Manuales y documentos", href: "/documentos", icono: "documento" },
];
const PILARES = [
  { titulo: "Quiénes somos", sub: "Un movimiento mundial y voluntario", href: "/nosotros" },
  { titulo: "Promesa y Ley Scout", sub: "El compromiso que nos une", href: "/nosotros#promesa" },
  { titulo: "Espacio seguro", sub: "Cómo cuidamos a niñas, niños y jóvenes", href: "/espacio-seguro" },
  { titulo: "Organización institucional", sub: "Estructura de la Asociación", href: "/nosotros#estructura" },
];
const CAMINOS: { titulo: string; sub: string; href: string; icono: NombreIcono }[] = [
  { titulo: "Quiero inscribir a mi hija o hijo", sub: "Guía para familias: proceso, fechas y preguntas", href: "/unete", icono: "familia" },
  { titulo: "Soy joven y quiero ser scout", sub: "Encuentra tu rama y un grupo cerca de ti", href: "/grupos", icono: "excursion" },
  { titulo: "Quiero ser dirigente voluntario", sub: "Formación UScout y cómo apoyar a un grupo", href: "/adultos/dirigencia", icono: "servicio" },
];
const GALERIA = ["galeria-campamento", "galeria-excursion", "galeria-servicio", "galeria-formacion", "galeria-convivencia"] as const;
const TONOS = ["bg-[#cfc5de]", "bg-[#c3b7d7]"];

export default async function Inicio() {
  const org = getOrganizacion();
  const est = getEstadisticas();
  const fotosRamas = [getFoto("rama-manada"), getFoto("rama-scouts"), getFoto("rama-caminantes"), getFoto("rama-rovers"), getFoto("rama-dirigencia")];
  const [principal, ...resto] = await getNoticiasSitio();
  // Fotos aprobadas en la galería del panel; mientras no haya, se ven las ilustraciones de siempre.
  const fotosGaleria = await getFotosDestacadas(undefined, 5);
  const recientes = resto.slice(0, 3);
  const archivo = resto.slice(3, 6);

  return (
    <>
      {/* Portada */}
      <section className="overflow-hidden bg-scout-claro">
        <div className="contenedor flex flex-col-reverse gap-x-14 gap-y-6 pb-9 pt-7 lg:grid lg:grid-cols-[1fr_1.3fr] lg:items-center lg:pb-16 lg:pt-18">
          <div className="flex flex-col items-start gap-4.5 lg:gap-5.5">
            <p className="antetitulo flex items-center gap-2.5 text-scout"><span aria-hidden="true" className="h-[3px] w-6 shrink-0 bg-scout lg:w-8" />{org.nombre}</p>
            <h1 className="titulo-display">Vive la aventura</h1>
            <p className="max-w-[34ch] text-lg lg:text-[1.3125rem]">
              Educación no formal para niñas, niños y jóvenes, junto a la familia y la escuela, a partir de la Promesa y la Ley Scout.
            </p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="/nosotros" className="btn btn-principal btn-grande">Conoce el movimiento</Link>
              <Link href="/unete" className="btn btn-secundario btn-grande">Cómo unirse</Link>
            </div>
          </div>
          <div className="relative h-75 sm:h-100 lg:h-140">
            <Foto foto={getFoto("portada-principal")} ilustrada preload sizes="(width >= 64rem) 45vw, 84vw"
              className="absolute right-0 top-0 h-[84%] w-[83%] rounded-lg text-right" />
            <Foto foto={getFoto("portada-secundaria")} tono="bg-[#b9accf]" sizes="40vw"
              className="absolute bottom-0 left-0 h-1/2 w-[45%] rounded-lg border-6 border-scout-claro lg:border-8" />
          </div>
        </div>
        <nav aria-label="¿Qué estás buscando?" className="border-y border-borde bg-white">
          <ul className="contenedor grid divide-borde max-sm:divide-y sm:grid-cols-2 xl:grid-cols-4 xl:divide-x">
            {ACCESOS.map((a) => (
              <li key={a.href}>
                <Link href={a.href} className="group flex items-center gap-3.5 py-3.5 text-scout sm:px-5 sm:py-5.5">
                  <Icono nombre={a.icono} className="size-7" />
                  <span className="flex-1 leading-tight">
                    <span className="block text-sm text-gris">{a.para}</span>
                    <span className="text-[1.0625rem] font-bold group-hover:underline lg:text-lg">{a.titulo}</span>
                  </span>
                  <Icono nombre="derecha" grosor={2} className="size-4.5 sm:hidden" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* El Movimiento */}
      <section id="movimiento" aria-labelledby="movimiento-titulo" className="sobre-morado bg-scout text-white">
        <div className="contenedor grid gap-x-24 gap-y-9 py-10 lg:grid-cols-[1fr_21rem] lg:py-24">
          <div>
            <p className="antetitulo text-sobre-morado">El Movimiento Scout</p>
            <h2 id="movimiento-titulo" className="mt-4 max-w-[26ch] text-[1.625rem] font-bold leading-[1.17] tracking-[-0.01em] text-pretty lg:mt-6 lg:text-[2.75rem]">
              Contribuimos a la educación de los jóvenes mediante un sistema de valores basado en la Promesa y la Ley Scout, para ayudar a construir un mundo mejor.
            </h2>
            <p className="mt-5 text-base text-sobre-morado">Misión publicada por la Asociación</p>
          </div>
          <nav aria-label="Conoce el movimiento">
            <ul className="border-t border-white/35">
              {PILARES.map((p) => (
                <li key={p.href} className="border-b border-white/35">
                  <Link href={p.href} className="group flex items-center justify-between gap-4 py-4 lg:py-5">
                    <span>
                      <span className="block font-titulo text-xl font-bold font-stretch-[110%] group-hover:underline lg:text-[1.375rem]">{p.titulo}</span>
                      <span className="text-base text-sobre-morado">{p.sub}</span>
                    </span>
                    <Icono nombre="flecha" grosor={2} className="size-5.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <Seccion id="apartados" fondo="lavanda" etiqueta="Apartados nacionales" titulo="Redes y equipos de la Asociación">
        <ul className="grid gap-4 lg:grid-cols-[2fr_1fr] lg:gap-6">
          {getApartados().map((a) => <li key={a.id} className="grid"><TarjetaApartado apartado={a} /></li>)}
          <li className="flex flex-col justify-center rounded-lg border-2 border-dashed border-[#b3a6c8] p-6 sm:p-8">
            <p className="titulo-bloque">Más apartados nacionales</p>
            <p className="mt-2 text-gris">Se agregarán aquí con sus propios colores e información.</p>
          </li>
        </ul>
      </Seccion>

      <Seccion id="ramas" etiqueta="Nuestras ramas" titulo="Un lugar para cada etapa" accion={{ texto: "Conoce todas las ramas", href: "/ramas" }}
        bajada="Una rama agrupa a las y los scouts según su rango de edad, con actividades y objetivos educativos propios.">
        {/* En el teléfono se desliza; desde tableta es una cuadrícula. */}
        <ul className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5">
          {getMenuRamas().map((r, i) => (
            <li key={r.href} className="w-42 shrink-0 sm:w-auto"><TarjetaRama rama={r} foto={fotosRamas[i]} tono={TONOS[i % 2]} /></li>
          ))}
        </ul>
      </Seccion>

      <Seccion id="calendario" fondo="lavanda" etiqueta="Calendario y eventos" titulo="Próximos eventos" accion={{ texto: "Ver calendario completo", href: "/calendario" }}>
        <EventosDestacados />
      </Seccion>

      <Seccion id="formacion" etiqueta="Cursos y certificados" titulo="Formación y certificados" accion={{ texto: "Catálogo completo", href: "/adultos/cursos" }}
        bajada={`Las personas adultas deben completar «Ley Crecer Juntos» y el Nivel Introductorio de I.M. El pago se realiza antes de inscribirse, por depósito o transferencia a la Asociación (${org.pagos.banco}).`}>
        <Certificados certificados={getCertificados()} />
        <h3 className="titulo-bloque mb-4 mt-10 text-2xl">Cursos de formación UScout</h3>
        <CursosDestacados cursos={getCursos().filter((c) => c.destacado)} />
      </Seccion>

      <Seccion id="noticias" fondo="lavanda" etiqueta="Noticias y comunicados" titulo="Lo más reciente" accion={{ texto: "Todas las publicaciones", href: "/noticias" }}>
        <div className="grid gap-x-12 gap-y-9 lg:grid-cols-[1.75fr_1fr]">
          <article>
            {principal.portada ? (
              <FotoGaleria imagen={principal.portada} sizes="(width >= 64rem) 55vw, 100vw" className="aspect-video w-full rounded-lg" />
            ) : (
              <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-[#cfc5de] text-scout">
                <Icono nombre="noticias" grosor={1} className="size-24 opacity-60 lg:size-32" />
              </div>
            )}
            <p className="mt-4.5 flex flex-wrap items-center gap-3 text-[0.9375rem]">
              <span className="rounded-sm bg-scout px-2.5 py-0.5 font-bold text-white">{TIPO[principal.tipo]}</span>
              <time dateTime={principal.fecha} className="font-semibold text-gris">{formatFecha(principal.fecha)}</time>
            </p>
            <h3 className="titulo-bloque mt-3 text-[1.625rem] lg:text-[2.5rem]">{principal.titulo}</h3>
            {resumenLegible(principal.resumen) && <p className="mt-3 max-w-[60ch] text-gris">{principal.resumen}</p>}
            <EnlaceNoticia noticia={principal} className="enlace mt-1">
              Leer más<span className="sr-only">: {principal.titulo}</span>{!principal.interna && <span aria-hidden="true"> ↗</span>}
            </EnlaceNoticia>
          </article>
          <ul>
            {recientes.map((n) => (
              <li key={n.id} className="border-b border-borde first:border-t lg:first:border-t-0">
                <EnlaceNoticia noticia={n} className="group flex gap-4.5 py-5">
                  {n.portada ? (
                    <FotoGaleria imagen={{ ...n.portada, src: n.portada.mini }} sizes="132px" className="h-20 w-24 shrink-0 rounded-sm sm:h-25 sm:w-33" />
                  ) : (
                    <span className="flex h-20 w-24 shrink-0 items-center justify-center rounded-sm bg-[#cfc5de] text-scout sm:h-25 sm:w-33">
                      <Icono nombre={n.tipo === "documento" ? "documento" : "noticias"} grosor={1.2} className="size-10 opacity-70" />
                    </span>
                  )}
                  <span>
                    <span className="block text-sm font-bold uppercase tracking-[0.04em] text-scout-medio">{TIPO[n.tipo]} · {formatFecha(n.fecha)}</span>
                    <span className="titulo-bloque mt-1 block font-bold group-hover:underline">{n.titulo}</span>
                  </span>
                </EnlaceNoticia>
              </li>
            ))}
          </ul>
        </div>
        <div className="tarjeta mt-9 flex flex-wrap items-center gap-x-7 gap-y-1 px-5.5 py-3">
          <h3 className="flex items-center gap-2.5 font-sans text-lg font-bold text-scout-oscuro"><Icono nombre="archivo" grosor={2} className="size-5 text-scout" />Archivo histórico</h3>
          {archivo.map((n) => (
            <EnlaceNoticia key={n.id} noticia={n} className="enlace text-base font-normal">{n.titulo}</EnlaceNoticia>
          ))}
          <Link href="/noticias" className="enlace text-base lg:ml-auto">Explorar el archivo <span aria-hidden="true">→</span></Link>
        </div>
      </Seccion>

      <Seccion id="galeria" etiqueta="Galería de actividades" titulo="Así vivimos el escultismo"
        accion={fotosGaleria.length ? { texto: "Ver la galería", href: "/galeria" } : undefined}>
        <div className="grid auto-rows-[8rem] grid-cols-2 gap-1.5 lg:auto-rows-[13.75rem] lg:grid-cols-4 lg:gap-2">
          {fotosGaleria.length > 0 ? fotosGaleria.map((f, i) => (
            <FotoGaleria key={f.id} imagen={f} sizes={i === 0 ? "50vw" : "25vw"}
              className={`size-full rounded-sm ${i === 0 ? "col-span-2 row-span-2" : ""}`} />
          )) : GALERIA.map((id, i) => (
            <Foto key={id} foto={getFoto(id)} tono={TONOS[i % 3 === 1 ? 1 : 0]} sizes={i === 0 ? "50vw" : "25vw"}
              className={`relative rounded-sm ${i === 0 ? "col-span-2 row-span-2" : ""}`} />
          ))}
        </div>
      </Seccion>

      <section id="recursos" aria-label="Recursos y documentos" className="bg-scout-claro">
        <div className="contenedor py-10 lg:py-18">
          <Biblioteca documentos={getDocumentos({ soloVigentes: true })} categorias={getCategoriasDocumentos()} limite={5} encabezado={
            <div className="mb-5">
              <p className="antetitulo">Recursos y documentos</p>
              <h2 className="titulo-seccion mt-3 lg:text-[2.25rem]">Biblioteca para dirigentes y familias</h2>
            </div>
          } />
          <div className="lg:pl-92"><Link href="/documentos" className="enlace mt-3">Ir a la biblioteca completa <span aria-hidden="true">→</span></Link></div>
        </div>
      </section>

      <section id="unete" aria-labelledby="unete-titulo" className="bg-white">
        <div className="contenedor grid gap-x-16 gap-y-8 py-10 lg:grid-cols-[1fr_1.2fr] lg:py-24">
          <Foto foto={getFoto("unete")} sizes="(width >= 64rem) 45vw, 100vw" className="relative min-h-64 rounded-lg lg:min-h-130" />
          <div className="flex flex-col justify-center gap-5.5">
            <div>
              <p className="antetitulo">Cómo formar parte</p>
              <h2 id="unete-titulo" className="titulo-seccion mt-3">Tu lugar en el movimiento</h2>
              <p className="mt-3 text-gris">Hay {est.gruposActivos} grupos en {est.distritos} distritos del país.</p>
            </div>
            <nav aria-label="Cómo unirse">
              <ul className="border-t-2 border-scout">
                {CAMINOS.map((c) => (
                  <li key={c.href} className="border-b border-borde">
                    <Link href={c.href} className="group flex items-center gap-4.5 py-4 lg:py-5">
                      <CirculoIcono nombre={c.icono} />
                      <span className="flex-1">
                        <span className="titulo-bloque block group-hover:underline lg:text-[1.375rem]">{c.titulo}</span>
                        <span className="text-base text-gris">{c.sub}</span>
                      </span>
                      <Icono nombre="flecha" grosor={2} className="size-5.5 text-scout" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/contacto" className="btn btn-principal btn-grande">Solicitar información</Link>
              <a href={`tel:${org.contacto.telefono.replace(/[^+\d]/g, "")}`} className="btn btn-secundario btn-grande">Llamar al {org.contacto.telefono.replace("+503 ", "")}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
