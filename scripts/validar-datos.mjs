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
console.log(`Grupos ${grupos.length} · Eventos ${eventos.length} · Documentos ${docs.length} (${docs.filter((x) => x.vigente).length} vigentes)`);
console.log(`\nAvisos (${avisos.length}):\n  ` + avisos.join("\n  "));
if (errores.length) { console.error(`\nErrores (${errores.length}):\n  ` + errores.join("\n  ")); process.exit(1); }
console.log("\nSin errores.");
