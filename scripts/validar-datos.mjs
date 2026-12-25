// Revisa que los JSON sean coherentes: ids únicos y referencias válidas.
// Uso: node scripts/validar-datos.mjs
import { existsSync, readFileSync } from "node:fs";
const d = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}.json`, import.meta.url)));
const errores = [], avisos = [];
const unicos = (arr, campo, nombre) => {
  const vistos = new Set();
  for (const x of arr) { if (vistos.has(x[campo])) errores.push(`${nombre}: ${campo} repetido ${x[campo]}`); vistos.add(x[campo]); }
};
const est = d("estructura"), deps = d("departamentos"), grupos = d("grupos"), eventos = d("eventos"),
  catEv = d("categorias-eventos"), docs = d("documentos"), catDoc = d("categorias-documentos"), ramas = d("ramas");
const ids = (a) => new Set(a.map((x) => x.id));
const prov = ids(est.provincias), dist = ids(est.distritos), dep = ids(deps), ce = ids(catEv), cd = ids(catDoc), rm = ids(ramas);
unicos(grupos, "numero", "grupos"); unicos(eventos, "id", "eventos"); unicos(docs, "id", "documentos");
est.distritos.forEach((x) => !prov.has(x.provinciaId) && errores.push(`distrito ${x.id}: provincia ${x.provinciaId} no existe`));
for (const g of grupos) {
  if (!dist.has(g.distritoId)) errores.push(`grupo ${g.numero}: distrito ${g.distritoId} no existe`);
  if (!dep.has(g.departamentoId)) errores.push(`grupo ${g.numero}: departamento ${g.departamentoId} no existe`);
  g.ramas.forEach((r) => !rm.has(r) && errores.push(`grupo ${g.numero}: rama ${r} no existe`));
  if (!g.nombre) avisos.push(`grupo ${g.numero}: falta nombre`);
  if (!g.lugarReunion) avisos.push(`grupo ${g.numero}: falta lugar de reunión`);
}
eventos.forEach((e) => {
  if (!ce.has(e.categoria)) errores.push(`evento ${e.id}: categoría ${e.categoria} no existe`);
  if (e.fechaInicio && e.fechaFin && e.fechaFin < e.fechaInicio) errores.push(`evento ${e.id}: termina antes de empezar`);
});
docs.forEach((x) => !cd.has(x.categoria) && errores.push(`documento ${x.id}: categoría ${x.categoria} no existe`));
ramas.filter((r) => !r.edadConfirmada).forEach((r) => avisos.push(`rama ${r.id}: edades por confirmar`));
// Imágenes: cada insignia y foto debe existir en public/, y el uniforme solo usa insignias registradas.
const insignias = d("insignias"), fotos = d("fotos");
const enPublic = (src) => existsSync(new URL(`../public${src}`, import.meta.url));
for (const [id, i] of Object.entries(insignias)) if (!enPublic(i.src)) errores.push(`insignia ${id}: no existe public${i.src}`);
for (const [id, f] of Object.entries(fotos)) {
  if (!f.src) avisos.push(`foto ${id}: falta la fotografía`);
  else if (!enPublic(f.src)) errores.push(`foto ${id}: no existe public${f.src}`);
}
JSON.stringify(d("uniforme"), (clave, v) => {
  if (clave === "insignia" && v && !insignias[v]) errores.push(`uniforme: insignia ${v} no existe`);
  return v;
});
// Apartados nacionales: archivos presentes, colores válidos y contraste mínimo WCAG 2.2 AA.
const luz = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => m - n); return (y + 0.05) / (x + 0.05); };
const apartados = d("apartados");
unicos(apartados, "id", "apartados");
for (const ap of apartados) {
  const t = ap.tema;
  for (const [k, v] of Object.entries(t)) if (!/^#[0-9a-f]{6}$/i.test(v)) errores.push(`apartado ${ap.id}: color ${k} inválido (${v})`);
  if (errores.some((e) => e.startsWith(`apartado ${ap.id}: color`))) continue;
  // [texto, fondo, mínimo, uso]
  const pares = [["#FFFFFF", t.marca, 4.5, "texto blanco sobre marca"], [t.sobreAcento, t.acento, 4.5, "texto de botones de acento"],
    [t.acento, t.marca, 3, "lema (texto grande) sobre marca"], [t.acentoTexto, "#FFFFFF", 4.5, "texto de acento sobre blanco"],
    [t.acentoTexto, t.suave, 4.5, "texto de acento sobre fondo suave"], [t.secundario, t.suave, 4.5, "titulares secundarios"],
    ["#FFFFFF", t.marca, 3, "botón de marca sobre acento"]];
  for (const [txt, fondo, min, uso] of pares) {
    const r = contraste(txt, fondo);
    if (r < min) errores.push(`apartado ${ap.id}: ${uso} tiene ${r.toFixed(2)}:1 (mínimo ${min}:1)`);
  }
  const imgs = [ap.logo, ap.fotos.principal, ap.fotos.secundaria, ...ap.fotos.galeria];
  for (const f of imgs) {
    if (!f.src) avisos.push(`apartado ${ap.id}: falta «${f.etiqueta}»`);
    else if (!enPublic(f.src)) errores.push(`apartado ${ap.id}: no existe public${f.src}`);
  }
}
console.log(`Grupos ${grupos.length} · Eventos ${eventos.length} · Documentos ${docs.length} (${docs.filter((x) => x.vigente).length} vigentes)`);
console.log(`\nAvisos (${avisos.length}):\n  ` + avisos.join("\n  "));
if (errores.length) { console.error(`\nErrores (${errores.length}):\n  ` + errores.join("\n  ")); process.exit(1); }
console.log("\nSin errores.");
