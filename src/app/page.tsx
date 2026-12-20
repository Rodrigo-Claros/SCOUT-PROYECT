import Link from "next/link";
import Ilustracion from "@/components/Ilustracion";
import EventosDestacados from "@/components/EventosDestacados";
import { Etiqueta, Seccion, TarjetaRama } from "@/components/ui";
import { getEstadisticas, getNavegacion, getNoticias, getRamas } from "@/lib/data";
import { formatFecha } from "@/lib/formato";

export default function Inicio() {
  const est = getEstadisticas();
  const [unete, buscar] = getNavegacion().llamadasAccion;
  const noticias = getNoticias("noticia").slice(0, 3);
  const ramas = getRamas();
  const edadMin = Math.min(...ramas.map((r) => r.edadMin));
  const edadMax = Math.max(...ramas.map((r) => r.edadMax));

  const cifras = [
    { valor: est.gruposActivos, texto: "grupos activos" },
    { valor: est.distritos, texto: "distritos en el país" },
    { valor: est.adultosEnCursos, texto: "adultos en formación" },
    { valor: est.insigniasMaderaEntregadas, texto: "Insignias de Madera entregadas" },
    est.miembrosInscritos !== null ? { valor: est.miembrosInscritos, texto: "miembros inscritos" } : null,
  ].filter((c) => c !== null);

  return (
    <>
      {/* Portada */}
      <section className="relative isolate overflow-hidden bg-scout text-white">
        <Ilustracion className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/55 via-black/20 to-transparent" aria-hidden="true" />
        <div className="contenedor flex min-h-[78svh] flex-col justify-end pb-14 pt-24 sm:min-h-[70vh]">
          <p className="font-titulo text-sm font-bold uppercase tracking-widest text-white/90">Scouts de El Salvador</p>
          <h1 className="mt-2 text-5xl font-extrabold leading-none drop-shadow sm:text-7xl">Vive la aventura</h1>
          <p className="mt-4 max-w-xl text-lg text-white drop-shadow">
            Campamentos, amistad y servicio para niñas, niños y jóvenes de {edadMin} a {edadMax} años, en grupos de todo el país.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href={unete.href} className="btn bg-white px-7 text-scout hover:bg-scout-claro">{unete.titulo}</Link>
            <Link href={buscar.href} className="btn border-2 border-white px-7 text-white hover:bg-white/15">{buscar.titulo}</Link>
          </div>
        </div>
      </section>

      {/* Cifras */}
      <section aria-label={`Cifras ${est.anio}`} className="contenedor -mt-6">
        <dl className="grid grid-cols-2 gap-3 rounded-3xl bg-white p-4 shadow-xl ring-1 ring-black/5 sm:p-6 lg:grid-cols-4">
          {cifras.map((c) => (
            <div key={c.texto} className="rounded-2xl bg-scout-claro p-4">
              <dt className="text-sm font-semibold text-gris">{c.texto}</dt>
              <dd className="font-titulo text-3xl font-extrabold text-scout sm:text-4xl">{c.valor}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-right text-sm text-gris">Fuente: {est.fuente}</p>
      </section>

      <Seccion titulo="Encuentra tu rama" id="ramas" accion={{ texto: "¿Qué rama me toca?", href: "/unete#edad" }}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ramas.map((r) => <TarjetaRama key={r.id} rama={r} />)}
        </div>
      </Seccion>

      <section id="eventos" aria-labelledby="eventos-titulo" className="contenedor mt-12">
        <EventosDestacados />
      </section>

      <Seccion titulo="Últimas noticias" id="noticias" accion={{ texto: "Todas las noticias", href: "/noticias" }}>
        <div className="grid gap-4 md:grid-cols-3">
          {noticias.map((n) => (
            <article key={n.id} className="flex flex-col rounded-2xl border border-black/10 p-5">
              <div className="flex items-center gap-2">
                <Etiqueta tono="scout">Noticia</Etiqueta>
                <time dateTime={n.fecha} className="text-sm text-gris">{formatFecha(n.fecha)}</time>
              </div>
              <h3 className="mt-3 font-titulo text-lg font-bold leading-snug">{n.titulo}</h3>
              {n.resumen && <p className="mt-2 line-clamp-3 text-gris">{n.resumen}</p>}
              <a href={n.urlOriginal} target="_blank" rel="noopener noreferrer"
                className="mt-auto inline-flex min-h-11 items-center pt-3 font-bold text-scout underline-offset-4 hover:underline">
                Leer más<span className="sr-only">: {n.titulo} (se abre en otra pestaña)</span>
              </a>
            </article>
          ))}
        </div>
      </Seccion>

      {/* Llamado final */}
      <section className="contenedor mt-14">
        <div className="rounded-3xl bg-scout px-6 py-10 text-center text-white sm:px-12">
          <h2 className="text-3xl font-extrabold">¿Listo para la aventura?</h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-white/90">Hay {est.gruposActivos} grupos esperándote. Busca el más cercano y visítalo en su día de reunión.</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={unete.href} className="btn bg-white px-7 text-scout hover:bg-scout-claro">{unete.titulo}</Link>
            <Link href={buscar.href} className="btn border-2 border-white px-7 text-white hover:bg-white/15">{buscar.titulo}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
