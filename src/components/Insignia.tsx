import Image from "next/image";
import { getInsignia, type InsigniaId } from "@/lib/insignias";

export default function Insignia({ id, alt = "", className, style, preload }:
  { id: InsigniaId; alt?: string; className?: string; style?: React.CSSProperties; preload?: boolean }) {
  const { src, ancho, alto } = getInsignia(id);
  return <Image src={src} width={ancho} height={alto} alt={alt} className={className} style={style} preload={preload} />;
}
