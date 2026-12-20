import type { Metadata } from "next";
import DirectorioGrupos from "@/components/DirectorioGrupos";
import { Cabecera, Seccion } from "@/components/ui";
import { getDepartamentos, getEstructura, getGrupos } from "@/lib/data";

export const metadata: Metadata = { title: "Grupos", description: "Directorio de grupos scouts de El Salvador por departamento." };

export default function Grupos() {
  const grupos = getGrupos();
  const { distritos } = getEstructura();
  return (
    <>
      <Cabecera etiqueta="Directorio" ruta={[{ titulo: "Grupos" }]} titulo="Busca tu grupo"
        bajada={`${grupos.length} grupos activos en ${distritos.length} distritos. Encuentra el más cercano y visítalo en su día de reunión.`} />
      <Seccion>
        <DirectorioGrupos grupos={grupos} departamentos={getDepartamentos()} distritos={distritos} />
      </Seccion>
    </>
  );
}
