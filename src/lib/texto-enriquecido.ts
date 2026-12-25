// Contenido con formato de las publicaciones: un Markdown pequeño y seguro.
// Se convierte en una estructura de datos (nunca en HTML crudo), así que no se puede inyectar código.
// Admite: ## títulos, ### subtítulos, párrafos, listas (- o 1.), citas (>), **negrita**, *cursiva*
// y [enlaces](https://…). Los enlaces solo pueden ser https, http, mailto o rutas del sitio.

export type Linea =
  | { t: "texto"; v: string }
  | { t: "negrita" | "cursiva"; hijos: Linea[] }
  | { t: "enlace"; href: string; externo: boolean; hijos: Linea[] }
  | { t: "salto" };

export type Bloque =
  | { tipo: "parrafo" | "titulo" | "subtitulo" | "cita"; contenido: Linea[] }
  | { tipo: "lista" | "numerada"; items: Linea[][] };

const ENLACE_SEGURO = /^(https?:\/\/[^\s<>"']+|mailto:[^\s<>"']+|\/(?!\/)[^\s<>"']*)$/i;

export function enlaceSeguro(href: string) {
  const limpio = href.trim();
  return ENLACE_SEGURO.test(limpio) ? limpio : null;
}

/** Interpreta negrita, cursiva y enlaces dentro de una línea. */
export function interpretarLinea(texto: string): Linea[] {
  const salida: Linea[] = [];
  let buffer = "";
  const vaciar = () => { if (buffer) { salida.push({ t: "texto", v: buffer }); buffer = ""; } };
  let i = 0;
  while (i < texto.length) {
    const resto = texto.slice(i);
    const negrita = /^\*\*(?=\S)([\s\S]*?\S)\*\*/.exec(resto);
    if (negrita) {
      vaciar(); salida.push({ t: "negrita", hijos: interpretarLinea(negrita[1]) }); i += negrita[0].length; continue;
    }
    const cursiva = /^([*_])(?=\S)([\s\S]*?\S)\1(?![*_])/.exec(resto);
    if (cursiva) {
      vaciar(); salida.push({ t: "cursiva", hijos: interpretarLinea(cursiva[2]) }); i += cursiva[0].length; continue;
    }
    const enlace = /^\[([^\]\n]+)\]\(([^)\s]+)\)/.exec(resto);
    if (enlace) {
      const href = enlaceSeguro(enlace[2]);
      vaciar();
      if (href) salida.push({ t: "enlace", href, externo: !href.startsWith("/"), hijos: interpretarLinea(enlace[1]) });
      else salida.push({ t: "texto", v: enlace[1] }); // enlace no permitido: queda solo el texto
      i += enlace[0].length; continue;
    }
    buffer += texto[i]; i += 1;
  }
  vaciar();
  return salida;
}

/** Varias líneas de un mismo párrafo: se respetan los saltos de línea. */
function conSaltos(lineas: string[]): Linea[] {
  return lineas.flatMap((l, n) => [...(n > 0 ? [{ t: "salto" } as const] : []), ...interpretarLinea(l)]);
}

export function interpretar(fuente: string | null | undefined): Bloque[] {
  if (!fuente) return [];
  const lineas = fuente.replace(/\r\n?/g, "\n").split("\n");
  const bloques: Bloque[] = [];
  let parrafo: string[] = [];
  let cita: string[] = [];
  let lista: { tipo: "lista" | "numerada"; items: string[] } | null = null;

  const cerrar = () => {
    if (parrafo.length) bloques.push({ tipo: "parrafo", contenido: conSaltos(parrafo) });
    if (cita.length) bloques.push({ tipo: "cita", contenido: conSaltos(cita) });
    if (lista) bloques.push({ tipo: lista.tipo, items: lista.items.map(interpretarLinea) });
    parrafo = []; cita = []; lista = null;
  };

  for (const cruda of lineas) {
    const linea = cruda.trimEnd();
    const titulo = /^(#{2,3})\s+(.+)$/.exec(linea);
    const vineta = /^\s*[-*]\s+(.+)$/.exec(linea);
    const numero = /^\s*\d{1,3}[.)]\s+(.+)$/.exec(linea);
    const citada = /^>\s?(.*)$/.exec(linea);

    if (!linea.trim()) { cerrar(); continue; }
    if (titulo) {
      cerrar();
      bloques.push({ tipo: titulo[1].length === 2 ? "titulo" : "subtitulo", contenido: interpretarLinea(titulo[2].trim()) });
    } else if (vineta || numero) {
      const tipo = vineta ? "lista" : "numerada";
      if (!lista || lista.tipo !== tipo) { cerrar(); lista = { tipo, items: [] }; }
      lista.items.push((vineta ?? numero)![1].trim());
    } else if (citada) {
      if (!cita.length) cerrar();
      cita.push(citada[1]);
    } else {
      if (lista || cita.length) cerrar();
      parrafo.push(linea.trim());
    }
  }
  cerrar();
  return bloques;
}

/** Texto plano (para descripciones, búsqueda y metadatos). */
export function textoPlano(fuente: string | null | undefined) {
  const plano = (ls: Linea[]): string => ls.map((l) =>
    l.t === "texto" ? l.v : l.t === "salto" ? " " : plano(l.hijos)).join("");
  return interpretar(fuente).map((b) => ("items" in b ? b.items.map(plano).join(" ") : plano(b.contenido))).join(" ").trim();
}
