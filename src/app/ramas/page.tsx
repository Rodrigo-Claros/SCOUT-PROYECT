import type { Metadata } from "next";
import { Cabecera, Seccion, TarjetaRama } from "@/components/ui";
import { getRamas } from "@/lib/data";

export const metadata: Metadata = { title: "Ramas", description: "Manada, Unidad Scout, Caminantes y Rovers: una etapa para cada edad." };

export default function Ramas() {
  return (
    <>
      <Cabecera etiqueta="Ramas" titulo="Una aventura para cada edad"
        bajada="El programa scout se vive en cuatro ramas. Cada una tiene su propio marco simbólico, sus retos y sus eventos." />
      <Seccion>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {getRamas().map((r) => <TarjetaRama key={r.id} rama={r} />)}
        </div>
      </Seccion>
    </>
  );
}
