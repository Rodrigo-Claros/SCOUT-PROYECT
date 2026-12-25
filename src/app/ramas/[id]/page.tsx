import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FotosEspacio, NoticiasEspacio } from "@/components/ContenidoEspacio";
import Insignia from "@/components/Insignia";
import PortadaRama from "@/components/PortadaRama";
import { Etiqueta, ListaDistintivos, Llamado, Seccion, TarjetaEvento } from "@/components/ui";
import { UniformeDeRama } from "@/components/UniformeInteractivo";
import { getEventosSitio } from "@/lib/contenido";
import { getCategoriasEventos, getDocumentos, getFoto, getRama, getRamas, getUniforme } from "@/lib/data";

// Contenido editable desde el panel: tras publicar o aprobar, la primera visita espera la versión
// nueva en vez de recibir una versión provisional mientras se regenera (Partial Prefetching).
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return getRamas().map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: PageProps<"/ramas/[id]">): Promise<Metadata> {
  const r = getRama((await params).id);
  return r ? { title: r.nombre, description: r.resumen } : { title: "Rama no encontrada" };
}

export default async function PaginaRama({ params }: PageProps<"/ramas/[id]">) {
  const rama = getRama((await params).id);
  if (!rama) notFound();

  const { ramas, fuente } = getUniforme();
  const u = ramas[rama.id];
  const eventos = await getEventosSitio({ categoria: rama.id });
  const categoria = getCategoriasEventos().find((c) => c.id === rama.id);
  const manual = getDocumentos({ categoria: "uniforme-y-marca", soloVigentes: true }).find((d) => d.serie === "manual-uniforme");

  const ficha = [["Marco simbólico", rama.marcoSimbolico], ["Gran evento", rama.evento]];
  if (rama.roles) ficha.push(["Roles en la patrulla", rama.roles.join(", ")]);
  if (rama.lema) ficha.push(["Lema", rama.lema]);

  return (
    <>
      <PortadaRama href={`/ramas/${rama.id}`} nombre={rama.nombre} antetitulo={u.antetitulo} insignia={u.insignia}
        altInsignia={`Insignia de compromiso de ${rama.nombre}`} foto={getFoto(`rama-${rama.id}`)}>
        <div className="flex flex-wrap gap-2">
          <Etiqueta tono="solido">{rama.edadMin} a {rama.edadMax} años</Etiqueta>
          {!rama.edadConfirmada && <Etiqueta tono="pendiente">Edades por confirmar</Etiqueta>}
        </div>
        <div className="max-w-[60ch]">
          <h2 className="font-sans text-[0.9375rem] font-bold text-gris">{u.simbolismo.titulo}</h2>
          <p className="mt-1 text-lg lg:text-xl">{u.simbolismo.texto}</p>
        </div>
      </PortadaRama>

      <section aria-labelledby="vida-titulo" className="contenedor grid gap-x-16 gap-y-6 pb-12 lg:grid-cols-2 lg:pb-18">
        <div>
          <p className="antetitulo">La vida en la rama</p>
          <h2 id="vida-titulo" className="titulo-seccion mt-3 lg:text-[2.75rem]">¿Cómo es {rama.nombre}?</h2>
          <p className="mt-4">{rama.descripcion}</p>
        </div>
        <dl className="self-end">
          {ficha.map(([t, v]) => (
            <div key={t} className="border-t border-borde py-4">
              <dt className="text-[0.9375rem] text-gris">{t}</dt>
              <dd className="font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Seccion id="uniforme" fondo="lavanda" etiqueta="El uniforme" titulo={`Así se ve la camisa de ${rama.nombre}`}
        bajada="Elige quién la porta y la etapa de progresión: la camisa muestra cada insignia en su lugar. Selecciona una insignia de la lista para resaltarla.">
        {/* key: al cambiar de rama se reinician las opciones elegidas. */}
        <UniformeDeRama key={rama.id} rama={rama.id} uniforme={u} />
      </Seccion>

      <Seccion id="progresion" etiqueta="Progresión personal" titulo="Insignias de progresión" bajada={u.progresion}>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(13rem,100%),1fr))] gap-7">
          {u.etapas.map((e, i) => (
            <li key={e.nombre}>
              <div className="tarjeta flex h-35 items-center justify-center text-center text-sm text-gris">
                {e.insignia
                  ? <Insignia id={e.insignia} alt={`Insignia ${e.nombre}`} className="size-27.5 object-contain" />
                  : <span className="p-2">Horquilla de madera (sin insignia)</span>}
              </div>
              <p className="mt-3 font-titulo text-[0.9375rem] font-extrabold uppercase text-scout-medio">Etapa {i + 1}</p>
              <h3 className="titulo-bloque text-[1.375rem]">{e.nombre}</h3>
              <p className="mt-2 text-base text-gris">{e.texto}</p>
            </li>
          ))}
        </ol>
      </Seccion>

      <section aria-labelledby="distintivos-titulo" className="contenedor grid gap-x-16 gap-y-6 pb-12 lg:grid-cols-[20rem_1fr] lg:pb-18">
        <div>
          <p className="antetitulo">Distintivos de la rama</p>
          <h2 id="distintivos-titulo" className="titulo-seccion mt-3 lg:text-[2.75rem]">Otras insignias</h2>
        </div>
        <ListaDistintivos items={u.otras} />
      </section>

      {eventos.length > 0 && (
        <Seccion id="eventos" fondo="lavanda" etiqueta="Calendario" titulo={`Eventos de ${rama.nombre}`} accion={{ texto: "Ver calendario completo", href: "/calendario" }}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {eventos.map((e) => <TarjetaEvento key={e.id} evento={e} categoria={categoria} conAnio />)}
          </div>
        </Seccion>
      )}

      <NoticiasEspacio espacioId={rama.id} nombre={rama.nombre} />
      <FotosEspacio espacioId={rama.id} nombre={rama.nombre} fondo="lavanda" />

      <Llamado titulo={u.llamado}>
        <Link href="/unete" className="btn btn-blanco btn-grande">Cómo unirse</Link>
        {manual && (
          <a href={manual.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
            Descargar el Manual del Uniforme<span className="sr-only"> (PDF, se abre en otra pestaña)</span>
          </a>
        )}
      </Llamado>
      <p className="contenedor py-6 text-[0.9375rem] text-gris">
        Fuente de las insignias: {fuente}{!rama.edadConfirmada && " Las edades de la rama están pendientes de confirmación por la Asociación."}
      </p>
    </>
  );
}
