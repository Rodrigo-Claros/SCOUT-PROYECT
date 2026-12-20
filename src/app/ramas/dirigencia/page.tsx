import type { Metadata } from "next";
import Link from "next/link";
import PortadaRama from "@/components/PortadaRama";
import { ListaDistintivos, Llamado, Seccion } from "@/components/ui";
import { UniformeDeDirigencia } from "@/components/UniformeInteractivo";
import { getFoto, getRamas, getUniforme } from "@/lib/data";

export const metadata: Metadata = { title: "Dirigencia", description: "Uniforme e insignias de las personas adultas voluntarias que acompañan a cada rama." };

export default function Dirigencia() {
  const u = getUniforme();
  return (
    <>
      <PortadaRama href="/ramas/dirigencia" nombre="Dirigencia" antetitulo="Personas adultas voluntarias" insignia="region-interamericana"
        altInsignia="Insignia Región Scout Interamericana" foto={getFoto("rama-dirigencia")}>
        <p className="max-w-[58ch] text-lg lg:text-xl">
          Las personas adultas que acompañan a cada rama portan la insignia de compromiso de esa rama, el rango de su cargo, la insignia de Ética y la de la Región Scout Interamericana.
        </p>
      </PortadaRama>

      <Seccion id="uniforme" fondo="lavanda" etiqueta="El uniforme" titulo="La camisa del dirigente"
        bajada="Elige la rama en la que sirve: cambian la insignia de compromiso y el color del rango.">
        <UniformeDeDirigencia ramas={getRamas().map(({ id, nombre }) => ({ id, nombre }))} uniformes={u.ramas} />
      </Seccion>

      <section aria-labelledby="distintivos-titulo" className="contenedor grid gap-x-16 gap-y-6 py-12 lg:grid-cols-[20rem_1fr] lg:py-18">
        <div>
          <p className="antetitulo">Distintivos de adultos</p>
          <h2 id="distintivos-titulo" className="titulo-seccion mt-3 lg:text-[2.75rem]">Insignias de la dirigencia</h2>
        </div>
        <ListaDistintivos items={u.dirigencia} />
      </section>

      <Llamado titulo="¿Quieres servir como dirigente voluntario?">
        <Link href="/adultos/cursos" className="btn btn-blanco btn-grande">Ver cursos y certificados</Link>
        <Link href="/adultos/dirigencia" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">Cómo empezar</Link>
      </Llamado>
      <p className="contenedor py-6 text-[0.9375rem] text-gris">Fuente de las insignias: {u.fuente}</p>
    </>
  );
}
