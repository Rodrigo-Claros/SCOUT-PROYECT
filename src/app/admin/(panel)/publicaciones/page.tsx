import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Aviso, CabeceraPanel, Celda, EstadoPastilla, EstadoVacio, Fila, Tabla, fechaHora } from "@/components/admin/ui";
import { aviso } from "@/lib/admin/contenido";
import { ESTADOS_CONTENIDO, estadoVisible, puedePublicar, type EstadoContenido } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";
import { CATEGORIAS_PUBLICACION } from "@/lib/admin/validacion";

export const metadata: Metadata = { title: "Publicaciones" };

const normalizar = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const ETIQUETA_FILTRO: Record<EstadoContenido, string> = {
  en_revision: "Pendientes de aprobación", borrador: "Borradores", programado: "Programadas", publicado: "Publicadas",
  rechazado: "Rechazadas", archivado: "Archivadas",
};

export default async function PaginaPublicaciones({ searchParams }: PageProps<"/admin/publicaciones">) {
  const { supabase, perfil } = await exigirModulo("publicaciones");
  const esAdmin = puedePublicar(perfil);
  const p = await searchParams;
  const estado = ESTADOS_CONTENIDO.includes(p.estado as EstadoContenido) ? p.estado as EstadoContenido : "";
  const espacio = typeof p.espacio === "string" ? p.espacio : "";
  const texto = typeof p.q === "string" ? p.q.trim().slice(0, 80) : "";

  let consulta = supabase.from("publicaciones")
    .select("id, titulo, estado, categoria, espacio_id, publicado_en, actualizado_en, espacio:espacios(nombre), autor:perfiles!publicaciones_autor_id_fkey(nombre)")
    .order("actualizado_en", { ascending: false }).limit(500);
  // Cada coordinador ve las de su espacio (RLS le deja ver también lo publicado de otros).
  if (!esAdmin) consulta = consulta.eq("espacio_id", perfil.espacio_id);
  const [{ data, error }, { data: espacios }] = await Promise.all([consulta, esAdmin ? supabase.from("espacios").select("id, nombre").order("nombre") : { data: [] }]);

  const ahora = new Date();
  const todas = (data ?? []).map((x) => ({ ...x, visible: estadoVisible(x.estado, x.publicado_en, ahora) }));
  const cuenta = (e: EstadoContenido) => todas.filter((x) => x.visible === e).length;
  const buscado = normalizar(texto);
  const lista = todas.filter((x) => (!estado || x.visible === estado) && (!espacio || x.espacio_id === espacio)
    && (!buscado || normalizar(x.titulo).includes(buscado)));
  const orden: EstadoContenido[] = ["en_revision", "borrador", "programado", "publicado", "rechazado", "archivado"];

  return (
    <div className="grid gap-7">
      <CabeceraPanel titulo="Publicaciones" bajada={esAdmin
        ? "Noticias, convocatorias y comunicados de todas las ramas. Lo que envían las ramas espera tu aprobación."
        : "Noticias de tu espacio. Cuando las envías a revisión, el nivel nacional las aprueba antes de publicarlas."}>
        <Link href="/admin/publicaciones/nueva" className="btn btn-principal">Nueva publicación</Link>
      </CabeceraPanel>
      {aviso(p.aviso) && <Aviso tono="exito">{aviso(p.aviso)}</Aviso>}
      {error && <Aviso tono="error">No se pudieron cargar las publicaciones. Recarga la página.</Aviso>}

      <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        <Link href="/admin/publicaciones" aria-current={!estado ? "page" : undefined} className="chip">Todas ({todas.length})</Link>
        {orden.map((e) => (
          <Link key={e} href={`/admin/publicaciones?estado=${e}`} aria-current={estado === e ? "page" : undefined} className="chip">
            {ETIQUETA_FILTRO[e]} ({cuenta(e)})
          </Link>
        ))}
      </nav>

      <Form action="/admin/publicaciones" className="tarjeta grid gap-4 p-4 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
        {estado && <input type="hidden" name="estado" value={estado} />}
        <div>
          <label htmlFor="q" className="block font-bold text-scout-oscuro">Buscar por título</label>
          <input id="q" name="q" type="search" defaultValue={texto} className="campo mt-1.5" />
        </div>
        {esAdmin ? (
          <div>
            <label htmlFor="espacio" className="block font-bold text-scout-oscuro">Rama u organización</label>
            <select id="espacio" name="espacio" defaultValue={espacio} className="campo mt-1.5">
              <option value="">Todas</option>
              {(espacios ?? []).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </div>
        ) : <div />}
        <button type="submit" className="btn btn-secundario">Filtrar</button>
      </Form>

      {lista.length === 0 ? (
        <EstadoVacio titulo={todas.length ? "No hay publicaciones con estos filtros" : "Todavía no hay publicaciones"} icono="noticias">
          {todas.length ? <Link href="/admin/publicaciones" className="enlace">Quitar filtros</Link>
            : "Crea la primera con «Nueva publicación». El sitio sigue mostrando las noticias anteriores mientras tanto."}
        </EstadoVacio>
      ) : (
        <Tabla titulo="Publicaciones" encabezados={["Título", "Estado", "Espacio", "Autor", "Publicación", "Última edición"]}>
          {lista.map((x) => (
            <Fila key={x.id}>
              <Celda etiqueta="Título" principal>
                <Link href={`/admin/publicaciones/${x.id}`} className="font-bold text-scout hover:underline">{x.titulo}</Link>
                <span className="block text-sm text-gris">{CATEGORIAS_PUBLICACION[x.categoria as keyof typeof CATEGORIAS_PUBLICACION]}</span>
              </Celda>
              <Celda etiqueta="Estado"><EstadoPastilla estado={x.visible} /></Celda>
              <Celda etiqueta="Espacio">{x.espacio?.nombre ?? x.espacio_id}</Celda>
              <Celda etiqueta="Autor">{x.autor?.nombre ?? "—"}</Celda>
              <Celda etiqueta="Publicación">{fechaHora(x.publicado_en) ?? "—"}</Celda>
              <Celda etiqueta="Última edición">{fechaHora(x.actualizado_en)}</Celda>
            </Fila>
          ))}
        </Tabla>
      )}
    </div>
  );
}
