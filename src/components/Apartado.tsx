import Image from "next/image";
import Link from "next/link";
import type { Apartado, TemaApartado } from "@/types";

/** Variables CSS con los colores propios del apartado (se usan como bg-(--ap-marca), etc.). */
export const temaApartado = (t: TemaApartado) => ({
  "--ap-marca": t.marca, "--ap-acento": t.acento, "--ap-secundario": t.secundario,
  "--ap-acento-texto": t.acentoTexto, "--ap-sobre-acento": t.sobreAcento, "--ap-suave": t.suave,
}) as React.CSSProperties;

/** Logo en círculo con borde de acento. Sin archivo, muestra el espacio marcado. */
export function LogoApartado({ apartado: a, className = "size-28" }: { apartado: Apartado; className?: string }) {
  return (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-(--ap-acento) bg-white ${className}`}>
      {a.logo.src
        ? <Image src={a.logo.src} alt={a.logo.alt} fill sizes="112px" className="object-contain p-2" />
        : <span role="img" aria-label={`${a.logo.alt} (pendiente)`} className="px-2 text-center text-sm font-bold leading-tight text-(--ap-marca)">{a.logo.etiqueta}</span>}
    </span>
  );
}

/** Tarjeta de la portada: toda la tarjeta enlaza a la página del apartado. */
export function TarjetaApartado({ apartado: a }: { apartado: Apartado }) {
  return (
    <Link href={`/apartados/${a.id}`} style={temaApartado(a.tema)}
      className="sobre-morado group flex flex-col gap-6 rounded-lg border-b-8 border-(--ap-acento) bg-(--ap-marca) p-6 text-white sm:flex-row sm:items-center sm:p-9">
      <LogoApartado apartado={a} className="size-24 sm:size-28" />
      <span className="flex flex-1 flex-col items-start gap-2">
        <span className="font-titulo text-[1.75rem] font-extrabold leading-[1.05] font-stretch-[112%] group-hover:underline sm:text-4xl">{a.nombre}</span>
        {/* Naranja sobre morado (3,3:1): solo en texto de 24 px o más y en negrita. */}
        <span className="text-2xl font-extrabold text-(--ap-acento)">{a.lema}</span>
        <span className="btn mt-3 bg-(--ap-acento) text-(--ap-sobre-acento)">{a.tarjeta.boton} <span aria-hidden="true">→</span></span>
      </span>
    </Link>
  );
}
