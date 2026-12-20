import { cacheLife } from "next/cache";
import Link from "next/link";
import { getCategoriasEventos, getEventosDestacados } from "@/lib/data";
import { TarjetaEvento } from "./ui";

// La fecha de hoy se lee dentro de "use cache": se calcula al generar la
// página y se renueva cada día, en lugar de en cada visita.
export default async function EventosDestacados() {
  "use cache";
  cacheLife("days");
  const hoy = new Date().toISOString().slice(0, 10);
  const destacados = getEventosDestacados(hoy);
  const categorias = getCategoriasEventos();
  const cat = (id: string) => categorias.find((c) => c.id === id);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="eventos-titulo" className="text-2xl font-extrabold sm:text-3xl">
            {destacados.modo === "proximos" ? "Próximos eventos" : `Calendario ${destacados.anio ?? ""}`}
          </h2>
          {destacados.modo === "recientes" && (
            <p className="mt-1 text-gris">
              Todavía no hay un calendario más reciente publicado. Estos son los últimos eventos del calendario {destacados.anio}.
            </p>
          )}
        </div>
        <Link href="/calendario" className="inline-flex min-h-11 items-center font-bold text-scout underline-offset-4 hover:underline">
          Ver calendario <span aria-hidden="true">&nbsp;→</span>
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {destacados.eventos.map((e) => (
          <TarjetaEvento key={e.id} evento={e} categoria={cat(e.categoria)} conAnio={destacados.modo === "recientes"} />
        ))}
      </div>
    </>
  );
}
