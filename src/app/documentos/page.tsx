import type { Metadata } from "next";
import Biblioteca from "@/components/Biblioteca";
import { Cabecera, Seccion } from "@/components/ui";
import { getCategoriasDocumentos, getDocumentos } from "@/lib/data";

export const metadata: Metadata = { title: "Recursos y documentos", description: "Manuales, reglamentos, formularios y memorias en PDF." };

export default function Documentos() {
  const documentos = getDocumentos();
  return (
    <>
      <Cabecera etiqueta="Recursos" titulo="Biblioteca para dirigentes y familias"
        bajada={`Manuales, reglamentos, formularios y memorias. ${documentos.filter((d) => d.vigente).length} documentos vigentes de ${documentos.length}.`} />
      <Seccion>
        <Biblioteca documentos={documentos} categorias={getCategoriasDocumentos()} />
      </Seccion>
    </>
  );
}
