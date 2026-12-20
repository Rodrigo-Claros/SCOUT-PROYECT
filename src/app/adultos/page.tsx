import type { Metadata } from "next";
import Link from "next/link";
import { Cabecera, ListaPreguntas, Seccion } from "@/components/ui";
import { getCursos, getEstadisticas, getFaq } from "@/lib/data";

export const metadata: Metadata = { title: "Ser dirigente", description: "Súmate como adulto voluntario al movimiento scout." };

export default function Adultos() {
  const est = getEstadisticas();
  const obligatorios = getCursos().filter((c) => c.obligatorio);
  const comoSer = getFaq("adultos").find((p) => p.pregunta.includes("dirigente"));

  return (
    <>
      <Cabecera etiqueta="Adultos" titulo="Ser dirigente"
        bajada="Acompaña a niñas, niños y jóvenes en su aventura. Te formamos para hacerlo bien y de forma segura." />

      <Seccion titulo="¿Cómo empiezo?" id="empezar">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-scout-claro p-6">
            <p className="text-lg">{comoSer?.respuesta ?? "Por confirmar."}</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href="/grupos" className="btn bg-scout text-white hover:bg-scout-oscuro">Busca un grupo</Link>
              <Link href="/adultos/cursos" className="btn border-2 border-scout text-scout hover:bg-white">Ver cursos</Link>
            </div>
          </div>
          <div className="rounded-2xl border border-black/10 p-6">
            <h3 className="font-titulo text-lg font-bold">Cursos obligatorios</h3>
            <ul className="mt-3 space-y-2">
              {obligatorios.map((c) => (
                <li key={c.id} className="flex gap-2"><span className="text-scout" aria-hidden="true">✓</span>{c.nombre}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-gris">
              En {est.anio}, {est.adultosEnCursos} adultos se formaron y se entregaron {est.insigniasMaderaEntregadas} Insignias de Madera.
            </p>
          </div>
        </div>
      </Seccion>

      <Seccion titulo="Preguntas frecuentes" id="faq">
        <ListaPreguntas preguntas={[...getFaq("adultos"), ...getFaq("seguridad")]} />
      </Seccion>
    </>
  );
}
