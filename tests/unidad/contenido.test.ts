import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { instanteDesdeLocalSV, localSVDesdeInstante, fechaSVDesdeInstante, moverMes, semanasDelMes } from "../../src/lib/fecha-sv.ts";
import {
  estadoVisible, puedeCancelarEvento, puedeEditarContenido, puedeEliminarContenido, puedeEditarFoto, revisionFotoCompleta,
} from "../../src/lib/admin/permisos.ts";
import { interpretar, interpretarLinea, textoPlano } from "../../src/lib/texto-enriquecido.ts";
import {
  crearSlug, esquemaAlbum, esquemaCancelacion, esquemaEvento, esquemaPublicacion, esquemaRevision, esquemaRevisionFoto, esquemaSubida,
} from "../../src/lib/admin/validacion.ts";

const caminantes = { rol: "coordinador_rama" as const, espacio_id: "caminantes", activo: true };
const admin = { rol: "admin_nacional" as const, espacio_id: "nacional", activo: true };

describe("texto enriquecido", () => {
  test("títulos, listas, citas y párrafos", () => {
    const b = interpretar("## Título\n\nPárrafo uno\nsigue\n\n- uno\n- dos\n\n1. primero\n\n> cita");
    assert.deepEqual(b.map((x) => x.tipo), ["titulo", "parrafo", "lista", "numerada", "cita"]);
    assert.equal(b[2].tipo === "lista" && b[2].items.length, 2);
  });
  test("negrita, cursiva y enlace seguro", () => {
    const l = interpretarLinea("Hola **mundo** y *todos* en [el sitio](https://scouts.org.sv)");
    assert.deepEqual(l.map((x) => x.t), ["texto", "negrita", "texto", "cursiva", "texto", "enlace"]);
  });
  test("los enlaces peligrosos quedan como texto", () => {
    for (const malo of ["javascript:alert(1)", "data:text/html,x", "//otro.sitio", "vbscript:x"]) {
      const l = interpretarLinea(`[clic](${malo})`);
      assert.ok(l.every((x) => x.t === "texto"), malo);
      assert.equal(l[0].t === "texto" && l[0].v, "clic", malo);
    }
  });
  test("el HTML no se interpreta: queda como texto", () => {
    assert.equal(textoPlano("<script>alert(1)</script>"), "<script>alert(1)</script>");
    assert.equal(interpretar("<img src=x onerror=alert(1)>")[0].tipo, "parrafo");
  });
  test("las rutas internas no se abren en otra pestaña", () => {
    const [e] = interpretarLinea("[calendario](/calendario)");
    assert.equal(e.t === "enlace" && e.externo, false);
  });
});

describe("fechas de El Salvador", () => {
  test("hora local a instante y de vuelta", () => {
    assert.equal(instanteDesdeLocalSV("2027-01-15T09:30"), "2027-01-15T15:30:00.000Z");
    assert.equal(localSVDesdeInstante("2027-01-15T15:30:00.000Z"), "2027-01-15T09:30");
    assert.equal(instanteDesdeLocalSV("15/01/2027"), null);
  });
  test("una hora de la noche en El Salvador ya es otro día en UTC", () => {
    assert.equal(fechaSVDesdeInstante("2027-01-16T03:00:00Z"), "2027-01-15");
  });
  test("meses y cuadrícula", () => {
    assert.equal(moverMes("2027-01", -1), "2026-12");
    assert.equal(moverMes("2026-12", 1), "2027-01");
    const semanas = semanasDelMes("2027-02"); // 1 de febrero de 2027 es lunes
    assert.equal(semanas[0][0], "2027-02-01");
    assert.ok(semanas.every((s) => s.length === 7));
  });
});

describe("permisos de contenido", () => {
  test("estadoVisible: programada cuya hora pasó cuenta como publicada", () => {
    assert.equal(estadoVisible("programado", "2020-01-01T00:00:00Z"), "publicado");
    assert.equal(estadoVisible("programado", "2999-01-01T00:00:00Z"), "programado");
  });
  test("un coordinador no edita lo publicado ni lo de otra rama", () => {
    assert.equal(puedeEditarContenido(caminantes, { espacio_id: "caminantes", estado: "borrador" }), true);
    assert.equal(puedeEditarContenido(caminantes, { espacio_id: "caminantes", estado: "publicado" }), false);
    assert.equal(puedeEditarContenido(caminantes, { espacio_id: "rovers", estado: "borrador" }), false);
    assert.equal(puedeEditarContenido(admin, { espacio_id: "rovers", estado: "publicado" }), true);
  });
  test("eliminar: borradores y rechazados de su espacio", () => {
    assert.equal(puedeEliminarContenido(caminantes, { espacio_id: "caminantes", estado: "rechazado" }), true);
    assert.equal(puedeEliminarContenido(caminantes, { espacio_id: "caminantes", estado: "en_revision" }), false);
  });
  test("cancelar: solo eventos publicados de su espacio", () => {
    assert.equal(puedeCancelarEvento(caminantes, { espacio_id: "caminantes", estado: "publicado", cancelado: false }), true);
    assert.equal(puedeCancelarEvento(caminantes, { espacio_id: "rovers", estado: "publicado", cancelado: false }), false);
  });
  test("fotos: el coordinador no toca las aprobadas", () => {
    assert.equal(puedeEditarFoto(caminantes, { espacio_id: "caminantes", estado: "pendiente" }), true);
    assert.equal(puedeEditarFoto(caminantes, { espacio_id: "caminantes", estado: "aprobada" }), false);
  });
  test("revisión de privacidad completa", () => {
    assert.ok(revisionFotoCompleta({ politicaRevisada: false, menoresIdentificables: false, consentimientoConfirmado: false }));
    assert.ok(revisionFotoCompleta({ politicaRevisada: true, menoresIdentificables: true, consentimientoConfirmado: false }));
    assert.equal(revisionFotoCompleta({ politicaRevisada: true, menoresIdentificables: true, consentimientoConfirmado: true }), null);
    assert.equal(revisionFotoCompleta({ politicaRevisada: true, menoresIdentificables: false, consentimientoConfirmado: false }), null);
  });
});

describe("validación de contenido", () => {
  const base = { titulo: "Campamento", categoria: "noticia", espacio_id: "caminantes", intencion: "borrador" };
  test("un borrador solo necesita título", () => {
    assert.ok(esquemaPublicacion.safeParse(base).success);
  });
  test("enviar a revisión exige descripción y contenido", () => {
    const r = esquemaPublicacion.safeParse({ ...base, intencion: "revision" });
    assert.equal(r.success, false);
  });
  test("la fecha de publicación se toma en hora de El Salvador", () => {
    const r = esquemaPublicacion.safeParse({ ...base, publicado_en: "2027-03-01T08:00" });
    assert.equal(r.success && r.data.publicado_en, "2027-03-01T14:00:00.000Z");
  });
  test("evento: fin antes del inicio y fechas imposibles", () => {
    const ev = { titulo: "Asamblea", inicia_en: "2027-03-02", termina_en: "2027-03-01", espacio_id: "nacional", intencion: "borrador" };
    assert.equal(esquemaEvento.safeParse(ev).success, false);
    assert.equal(esquemaEvento.safeParse({ ...ev, termina_en: "2027-02-30" }).success, false);
    assert.ok(esquemaEvento.safeParse({ ...ev, termina_en: "2027-03-02", hora_inicio: "08:00", hora_fin: "12:00" }).success);
    assert.equal(esquemaEvento.safeParse({ ...ev, termina_en: "2027-03-02", hora_inicio: "12:00", hora_fin: "08:00" }).success, false);
  });
  test("evento con inscripción exige enlace o instrucciones; el enlace debe ser https", () => {
    const ev = { titulo: "Curso", inicia_en: "2027-03-02", termina_en: "2027-03-02", espacio_id: "nacional", intencion: "borrador", requiere_inscripcion: "on" };
    assert.equal(esquemaEvento.safeParse(ev).success, false);
    assert.equal(esquemaEvento.safeParse({ ...ev, inscripcion_url: "http://inseguro.com" }).success, false);
    assert.equal(esquemaEvento.safeParse({ ...ev, inscripcion_url: "javascript:alert(1)" }).success, false);
    assert.ok(esquemaEvento.safeParse({ ...ev, inscripcion_url: "https://forms.office.com/x" }).success);
  });
  test("rechazar o cancelar exige motivo", () => {
    const id = "6f1c1b7e-8a8e-4f7f-9a4e-3c2b1a0d9e8f";
    assert.equal(esquemaRevision.safeParse({ id, decision: "rechazar" }).success, false);
    assert.ok(esquemaRevision.safeParse({ id, decision: "aprobar" }).success);
    assert.equal(esquemaCancelacion.safeParse({ id, motivo: "" }).success, false);
  });
  test("fotos: hay que decir si aparecen menores", () => {
    assert.equal(esquemaSubida.safeParse({ espacio_id: "rovers", texto_alternativo: "Fogata" }).success, false);
    const r = esquemaSubida.safeParse({ espacio_id: "rovers", texto_alternativo: "Fogata", menores_identificables: "si" });
    assert.equal(r.success && r.data.menores_identificables, true);
    const id = "6f1c1b7e-8a8e-4f7f-9a4e-3c2b1a0d9e8f";
    assert.equal(esquemaRevisionFoto.safeParse({ id, decision: "rechazar", menores_identificables: "no" }).success, false);
  });
  test("álbum: fecha obligatoria", () => {
    assert.equal(esquemaAlbum.safeParse({ titulo: "Campamento", espacio_id: "rovers" }).success, false);
  });
  test("slug sin tildes ni signos", () => {
    assert.equal(crearSlug("¡Campamento Nacional 2027: inscripciones abiertas!"), "campamento-nacional-2027-inscripciones-abiertas");
    assert.equal(crearSlug("Año de la Niñez"), "ano-de-la-ninez");
    assert.equal(crearSlug("¿?"), "publicacion");
  });
});
