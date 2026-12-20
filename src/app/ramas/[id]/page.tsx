import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecera, Etiqueta, Seccion, TarjetaEvento } from "@/components/ui";
import { getCategoriasEventos, getEventos, getRama, getRamas } from "@/lib/data";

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

  const eventos = getEventos({ categoria: rama.id });
  const categoria = getCategoriasEventos().find((c) => c.id === rama.id);
  const otras = getRamas().filter((r) => r.id !== rama.id);

  const ficha: [string, React.ReactNode][] = [
    ["Edades", <>{rama.edadMin} a {rama.edadMax} años {!rama.edadConfirmada && <Etiqueta tono="aviso">Por confirmar</Etiqueta>}</>],
    ["Integrantes", rama.miembros],
    ["Marco simbólico", rama.marcoSimbolico],
    ["Gran evento", rama.evento],
  ];
  if (rama.lema) ficha.push(["Lema", rama.lema]);

  return (
    <>
      <Cabecera etiqueta="Rama" titulo={rama.nombre} bajada={rama.resumen} color={rama.color} />

      <Seccion>
        <div className="grid gap-6 md:grid-cols-[1fr_1.3fr]">
          <dl className="divide-y divide-black/10 self-start rounded-2xl border-2" style={{ borderColor: rama.color }}>
            {ficha.map(([t, v]) => (
              <div key={t} className="p-4">
                <dt className="text-sm font-semibold text-gris">{t}</dt>
                <dd className="mt-0.5 flex flex-wrap items-center gap-2 font-titulo font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h2 className="text-2xl font-extrabold">¿Cómo es {rama.nombre}?</h2>
            <p className="mt-3 text-lg leading-relaxed">{rama.descripcion}</p>
            {rama.roles && (
              <>
                <h3 className="mt-6 font-titulo text-lg font-bold">Roles en la patrulla</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {rama.roles.map((rol) => (
                    <li key={rol} className="rounded-full px-3 py-1 font-semibold ring-2" style={{ ["--tw-ring-color" as string]: rama.color }}>
                      {rol}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <Link href="/unete" className="btn mt-6 bg-scout text-white hover:bg-scout-oscuro">Quiero unirme</Link>
          </div>
        </div>
      </Seccion>

      <Seccion titulo={`Eventos de ${rama.nombre}`} id="eventos" accion={{ texto: "Ver calendario completo", href: "/calendario" }}>
        {eventos.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {eventos.map((e) => <TarjetaEvento key={e.id} evento={e} categoria={categoria} conAnio />)}
          </div>
        ) : (
          <p className="rounded-2xl bg-scout-claro p-5">Aún no hay eventos publicados para esta rama.</p>
        )}
      </Seccion>

      <Seccion titulo="Otras ramas" id="otras">
        <ul className="flex flex-wrap gap-3">
          {otras.map((r) => (
            <li key={r.id}>
              <Link href={`/ramas/${r.id}`} className="btn border-2 bg-white text-tinta hover:bg-gray-50" style={{ borderColor: r.color }}>
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: r.color }} aria-hidden="true" />
                {r.nombre}
              </Link>
            </li>
          ))}
        </ul>
      </Seccion>
    </>
  );
}
