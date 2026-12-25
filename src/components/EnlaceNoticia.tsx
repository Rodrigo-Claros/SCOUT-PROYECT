import Link from "next/link";
import type { Noticia } from "@/types";

/** Las noticias del panel se leen en el sitio; las del sitio anterior abren en otra pestaña. */
export default function EnlaceNoticia({ noticia, className, children }:
  { noticia: Noticia; className?: string; children: React.ReactNode }) {
  if (noticia.interna) return <Link href={noticia.urlOriginal} className={className}>{children}</Link>;
  return (
    <a href={noticia.urlOriginal} target="_blank" rel="noopener noreferrer" className={className}>
      {children}<span className="sr-only"> (se abre en otra pestaña)</span>
    </a>
  );
}
