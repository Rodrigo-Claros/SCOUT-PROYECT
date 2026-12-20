import type { Metadata } from "next";
import Certificados from "@/components/Certificados";
import DatosPago from "@/components/DatosPago";
import TarjetaCurso from "@/components/TarjetaCurso";
import { Cabecera, ListaPreguntas, Seccion } from "@/components/ui";
import { getCertificados, getCursos, getEstadisticas, getFaq, getOrganizacion } from "@/lib/data";

export const metadata: Metadata = { title: "Cursos y certificados", description: "Certificados obligatorios, ruta de formación de adultos (MEAM), requisitos y pagos." };

const CUADRICULA = "grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3";

export default function Cursos() {
  const cursos = getCursos();
  const ruta = cursos.filter((c) => c.nivel !== null);
  const otros = cursos.filter((c) => c.nivel === null);
  const est = getEstadisticas();

  return (
    <>
      <Cabecera etiqueta="Cursos y certificados" titulo="Formación y certificados"
        bajada={`Las personas adultas deben completar «Ley Crecer Juntos» y el Nivel Introductorio de I.M. En ${est.anio}, ${est.adultosEnCursos} adultos participaron en cursos.`} />

      <Seccion>
        <h2 className="sr-only">Certificados</h2>
        <Certificados certificados={getCertificados()} />
      </Seccion>

      <Seccion titulo="Ruta de formación" id="ruta" etiqueta="Cursos UScout" fondo="lavanda"
        bajada={`${ruta.length} niveles del Modelo Educativo para los Adultos (MEAM).`}>
        <ol className={CUADRICULA}>{ruta.map((c) => <li key={c.id} className="grid"><TarjetaCurso curso={c} /></li>)}</ol>
      </Seccion>

      <Seccion titulo="Requisitos y actualización" id="obligatorios" etiqueta="Otros cursos">
        <div className={CUADRICULA}>{otros.map((c) => <TarjetaCurso key={c.id} curso={c} />)}</div>
      </Seccion>

      <Seccion titulo="Cómo pagar un curso" id="pagos" etiqueta="Pagos" fondo="lavanda" bajada="Haz el pago antes de llenar el formulario de inscripción.">
        <DatosPago pagos={getOrganizacion().pagos} />
      </Seccion>

      <Seccion titulo="Preguntas frecuentes" id="faq">
        <ListaPreguntas preguntas={getFaq("adultos")} />
      </Seccion>
    </>
  );
}
