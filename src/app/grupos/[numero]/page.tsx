import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecera, Etiqueta, Seccion } from "@/components/ui";
import { getDepartamentos, getEstructura, getGrupo, getGrupos, getOrganizacion, getRamas } from "@/lib/data";
import { formatHora, nombreDia } from "@/lib/formato";

export function generateStaticParams() {
  return getGrupos().map((g) => ({ numero: String(g.numero) }));
}

export async function generateMetadata({ params }: PageProps<"/grupos/[numero]">): Promise<Metadata> {
  const g = getGrupo(Number((await params).numero));
  return { title: g ? `Grupo ${g.numero}${g.nombre ? ` ${g.nombre}` : ""}` : "Grupo no encontrado" };
}

export default async function FichaGrupo({ params }: PageProps<"/grupos/[numero]">) {
  const g = getGrupo(Number((await params).numero));
  if (!g) notFound();

  const { distritos, provincias } = getEstructura();
  const distrito = distritos.find((d) => d.id === g.distritoId);
  const provincia = provincias.find((p) => p.id === distrito?.provinciaId);
  const departamento = getDepartamentos().find((d) => d.id === g.departamentoId);
  const ramas = getRamas().filter((r) => g.ramas.includes(r.id));
  const osn = getOrganizacion().contacto.correos[0];

  const datos: [string, React.ReactNode][] = [
    ["Lugar de reunión", g.lugarReunion ?? "Por confirmar"],
    ["Horario", g.horario ? `${nombreDia(g.horario.dia)}, ${formatHora(g.horario.inicio)} a ${formatHora(g.horario.fin)}` : "Por confirmar"],
    ["Departamento", departamento?.nombre ?? "Por confirmar"],
    ["Distrito", distrito ? `${distrito.nombre}${distrito.comisionado ? ` (comisionado: ${distrito.comisionado})` : ""}` : "Por confirmar"],
    ["Provincia", provincia?.nombre ?? "Por confirmar"],
    ["Ramas", ramas.length ? ramas.map((r) => r.nombre).join(", ") : "Por confirmar"],
  ];

  return (
    <>
      <Cabecera etiqueta={`Grupo ${g.numero}`} ruta={[{ titulo: "Grupos", href: "/grupos" }, { titulo: `Grupo ${g.numero}` }]} titulo={g.nombre ?? `Grupo ${g.numero}`}
        bajada={g.nombre ? undefined : "Nombre por confirmar"} />
      <Seccion>
        <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <dl className="divide-y divide-borde rounded-lg border border-borde">
            {datos.map(([t, v]) => (
              <div key={t} className="grid gap-1 p-4 sm:grid-cols-[11rem_1fr]">
                <dt className="font-semibold text-gris">{t}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <aside className="self-start rounded-lg bg-scout-claro p-6">
            {(!g.horario || !g.horario.confirmado) && <Etiqueta tono="pendiente">Horario por confirmar</Etiqueta>}
            {g.horario && <p className="mt-2 text-sm text-gris">Fuente del horario: {g.horario.fuente}.</p>}
            <h2 className="mt-4 titulo-bloque">Contacto del grupo</h2>
            {g.contacto ? (
              <ul className="mt-2 space-y-1">
                {g.contacto.nombre && <li>{g.contacto.nombre}</li>}
                {g.contacto.telefono && <li><a className="underline" href={`tel:${g.contacto.telefono}`}>{g.contacto.telefono}</a></li>}
                {g.contacto.email && <li><a className="underline" href={`mailto:${g.contacto.email}`}>{g.contacto.email}</a></li>}
              </ul>
            ) : (
              <p className="mt-2">
                Aún no tenemos el contacto directo. Escribe a la {osn.area} y te ponemos en contacto:{" "}
                <a href={`mailto:${osn.email}`} className="font-bold text-scout underline">{osn.email}</a>
              </p>
            )}
            <Link href="/grupos" className="btn mt-5 btn-secundario">
              <span aria-hidden="true">←</span> Volver al directorio
            </Link>
          </aside>
        </div>
      </Seccion>
    </>
  );
}
