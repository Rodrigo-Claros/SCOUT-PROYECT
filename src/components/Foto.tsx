import Image from "next/image";
import type { Foto as TipoFoto } from "@/types";
import Ilustracion from "./Ilustracion";

// Espacio para una fotografía. Mientras no haya archivo en src/data/fotos.json
// se muestra un marcador lavanda que indica qué foto va ahí.
export default function Foto({ foto, className = "", sizes = "100vw", tono = "bg-[#cfc5de]", ilustrada = false, preload = false, describir = false }:
  { foto: TipoFoto; className?: string; sizes?: string; tono?: string; ilustrada?: boolean; preload?: boolean; describir?: boolean }) {
  // describir: sin archivo todavía, el marcador se anuncia con el texto alternativo previsto.
  const marcador = describir && !foto.src ? { role: "img", "aria-label": `${foto.alt} (fotografía pendiente)` } : {};
  return (
    <div {...marcador} className={`overflow-hidden ${tono} ${className}`}>
      {foto.src ? (
        <Image src={foto.src} alt={foto.alt} fill sizes={sizes} preload={preload} className="object-cover" />
      ) : (
        <>
          {ilustrada && <Ilustracion className="absolute inset-0 size-full" />}
          <span aria-hidden="true" className="relative block p-3.5 text-sm leading-snug text-[#3e3550]">{foto.etiqueta}</span>
        </>
      )}
    </div>
  );
}
