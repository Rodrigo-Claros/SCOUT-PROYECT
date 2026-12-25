import Link from "next/link";
import { interpretar, type Linea } from "@/lib/texto-enriquecido";

// Muestra el contenido de una publicación. Se arma con elementos de React a partir de la
// estructura de lib/texto-enriquecido (nunca con HTML crudo). Sirve en el sitio, en la vista
// previa del panel y en el editor (no usa nada exclusivo del servidor).

function Lineas({ lineas }: { lineas: Linea[] }) {
  return lineas.map((l, i) => {
    switch (l.t) {
      case "texto": return l.v;
      case "salto": return <br key={i} />;
      case "negrita": return <strong key={i}><Lineas lineas={l.hijos} /></strong>;
      case "cursiva": return <em key={i}><Lineas lineas={l.hijos} /></em>;
      case "enlace": return l.externo
        ? <a key={i} href={l.href} target="_blank" rel="noopener noreferrer" className="enlace font-normal"><Lineas lineas={l.hijos} /><span className="sr-only"> (se abre en otra pestaña)</span></a>
        : <Link key={i} href={l.href} className="enlace font-normal"><Lineas lineas={l.hijos} /></Link>;
    }
  });
}

export default function TextoEnriquecido({ fuente, className = "" }: { fuente: string | null | undefined; className?: string }) {
  const bloques = interpretar(fuente);
  return (
    <div className={`max-w-[70ch] space-y-5 text-lg leading-relaxed ${className}`}>
      {bloques.map((b, i) => {
        switch (b.tipo) {
          case "titulo": return <h2 key={i} className="titulo-bloque pt-4 text-[1.75rem]"><Lineas lineas={b.contenido} /></h2>;
          case "subtitulo": return <h3 key={i} className="titulo-bloque pt-2 text-[1.375rem]"><Lineas lineas={b.contenido} /></h3>;
          case "cita": return <blockquote key={i} className="border-l-4 border-scout bg-scout-claro px-5 py-4 text-scout-oscuro"><Lineas lineas={b.contenido} /></blockquote>;
          case "lista": return <ul key={i} className="list-disc space-y-1.5 pl-6 marker:text-scout">{b.items.map((it, j) => <li key={j}><Lineas lineas={it} /></li>)}</ul>;
          case "numerada": return <ol key={i} className="list-decimal space-y-1.5 pl-6 marker:font-bold marker:text-scout">{b.items.map((it, j) => <li key={j}><Lineas lineas={it} /></li>)}</ol>;
          default: return <p key={i}><Lineas lineas={b.contenido} /></p>;
        }
      })}
    </div>
  );
}
