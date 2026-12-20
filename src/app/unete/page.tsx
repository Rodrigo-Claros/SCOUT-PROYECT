import type { Metadata } from "next";
import Link from "next/link";
import SelectorEdad from "@/components/SelectorEdad";
import { Cabecera, ListaPreguntas, Seccion } from "@/components/ui";
import { getEstadisticas, getFaq, getOrganizacion, getRamas } from "@/lib/data";

export const metadata: Metadata = { title: "Únete", description: "Descubre qué rama te corresponde y cómo inscribirte en un grupo scout." };

export default function Unete() {
  const est = getEstadisticas();
  const siscout = getOrganizacion().plataformas.find((p) => p.nombre === "SIScout");
  const inscripciones = getFaq("unete").find((p) => p.pregunta.includes("inscripciones"));

  const pasos = [
    { titulo: "Busca un grupo cerca", texto: `Hay ${est.gruposActivos} grupos en ${est.distritos} distritos. Filtra por departamento en el directorio.`, enlace: { texto: "Busca tu grupo", href: "/grupos" } },
    { titulo: "Visítalo en su día de reunión", texto: "Ve con tu familia, conoce a los dirigentes y pregunta por la rama que te toca." },
    { titulo: "Inscríbete en el período abierto", texto: inscripciones?.respuesta ?? "Pregunta al grupo por las fechas de inscripción." },
    { titulo: "Completa tu registro", texto: siscout ? `El grupo te registra en ${siscout.nombre}: ${siscout.descripcion.charAt(0).toLowerCase()}${siscout.descripcion.slice(1)}` : "El grupo completa tu registro en la asociación." },
  ];

  return (
    <>
      <Cabecera etiqueta="Únete" titulo="Tu aventura empieza aquí"
        bajada="Descubre qué rama te corresponde según tu edad y cómo dar el primer paso." />

      <Seccion titulo="¿Qué rama me toca?" id="edad">
        <SelectorEdad ramas={getRamas()} />
      </Seccion>

      <Seccion titulo="Cómo inscribirte" id="pasos">
        <ol className="grid gap-4 md:grid-cols-2">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="flex gap-4 rounded-2xl border border-black/10 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-scout font-titulo text-lg font-extrabold text-white" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3 className="font-titulo text-lg font-bold">{p.titulo}</h3>
                <p className="mt-1 text-gris">{p.texto}</p>
                {p.enlace && (
                  <Link href={p.enlace.href} className="inline-flex min-h-11 items-center font-bold text-scout underline-offset-4 hover:underline">
                    {p.enlace.texto} <span aria-hidden="true">&nbsp;→</span>
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Seccion>

      <Seccion titulo="Preguntas frecuentes" id="faq">
        <ListaPreguntas preguntas={getFaq("unete")} />
      </Seccion>
    </>
  );
}
