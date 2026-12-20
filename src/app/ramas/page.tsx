import type { Metadata } from "next";
import Link from "next/link";
import { Cabecera, Llamado, Seccion, TarjetaRama } from "@/components/ui";
import { getFoto, getMenuRamas, getRamas } from "@/lib/data";

export const metadata: Metadata = { title: "Ramas", description: "Manada, Unidad Scout, Caminantes, Rovers y Dirigencia: una etapa para cada edad." };

export default function Ramas() {
  const menu = getMenuRamas();
  const fotos = [getFoto("rama-manada"), getFoto("rama-scouts"), getFoto("rama-caminantes"), getFoto("rama-rovers"), getFoto("rama-dirigencia")];
  return (
    <>
      <Cabecera etiqueta="Ramas" titulo="Un lugar para cada etapa"
        bajada="El programa scout se vive en cuatro ramas, cada una con su marco simbólico, sus retos y sus eventos. Las acompaña la Dirigencia: personas adultas voluntarias." />
      <Seccion>
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
          {menu.map((r, i) => <li key={r.href}><TarjetaRama rama={r} foto={fotos[i]} tono={i % 2 ? "bg-[#c3b7d7]" : undefined} /></li>)}
        </ul>
        <dl className="mt-12 grid gap-x-16 md:grid-cols-2">
          {getRamas().map((r) => (
            <div key={r.id} className="border-t border-borde py-5">
              <dt className="titulo-bloque">{r.nombre}</dt>
              <dd className="mt-1.5 text-gris">{r.resumen}</dd>
            </div>
          ))}
        </dl>
      </Seccion>
      <Llamado titulo="¿No sabes cuál te corresponde?">
        <Link href="/unete#edad" className="btn btn-blanco btn-grande">Buscar por edad</Link>
      </Llamado>
    </>
  );
}
