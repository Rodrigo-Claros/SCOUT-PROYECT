import type { Metadata } from "next";
import { Suspense } from "react";
import Buscador from "@/components/Buscador";
import { Cabecera, Seccion } from "@/components/ui";
import { getIndiceBusqueda } from "@/lib/data";

export const metadata: Metadata = { title: "Buscar", description: "Busca cursos, grupos, documentos, noticias y eventos.", robots: { index: false } };

export default function Buscar() {
  return (
    <>
      <Cabecera etiqueta="Buscar" titulo="Busca en el sitio" />
      <Seccion>
        <Suspense fallback={<p className="text-gris">Cargando el buscador…</p>}>
          <Buscador indice={getIndiceBusqueda()} />
        </Suspense>
      </Seccion>
    </>
  );
}
