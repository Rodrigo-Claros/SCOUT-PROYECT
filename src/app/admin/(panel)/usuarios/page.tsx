import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import {
  Aviso, CabeceraPanel, Celda, EstadoCuenta, EstadoVacio, EtiquetaRol, Fila, Tabla, fechaHora,
} from "@/components/admin/ui";
import { DATOS_ROL, ROLES, esRol } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";

export const metadata: Metadata = { title: "Usuarios" };

const normalizar = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export default async function PaginaUsuarios({ searchParams }: PageProps<"/admin/usuarios">) {
  const { supabase, perfil: yo } = await exigirModulo("usuarios");
  const filtros = await searchParams;
  const texto = typeof filtros.q === "string" ? filtros.q.trim().slice(0, 80) : "";
  const rol = esRol(filtros.rol) ? filtros.rol : "";
  const espacio = typeof filtros.espacio === "string" ? filtros.espacio : "";
  const estado = filtros.estado === "activas" || filtros.estado === "desactivadas" ? filtros.estado : "";

  const [{ data: perfiles, error }, { data: espacios }] = await Promise.all([
    supabase.from("perfiles")
      .select("id, nombre, correo, cargo, rol, espacio_id, activo, ultima_actividad_en, espacio:espacios(nombre)")
      .order("nombre"),
    supabase.from("espacios").select("id, nombre").order("nombre"),
  ]);

  // Pocas cuentas: se filtra en el servidor sin armar filtros de texto para la API.
  const buscado = normalizar(texto);
  const lista = (perfiles ?? []).filter((p) =>
    (!buscado || normalizar(`${p.nombre} ${p.correo} ${p.cargo ?? ""}`).includes(buscado))
    && (!rol || p.rol === rol) && (!espacio || p.espacio_id === espacio)
    && (!estado || (estado === "activas" ? p.activo : !p.activo)));
  const hayFiltros = Boolean(texto || rol || espacio || estado);

  return (
    <div className="grid gap-7">
      <CabeceraPanel titulo="Usuarios" bajada="Cuentas con acceso al panel. Solo el administrador nacional las crea y asigna su rol.">
        <Link href="/admin/usuarios/nuevo" className="btn btn-principal">Crear cuenta</Link>
      </CabeceraPanel>

      <Form action="/admin/usuarios" className="tarjeta grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_auto] xl:items-end">
        <div>
          <label htmlFor="q" className="block font-bold text-scout-oscuro">Buscar</label>
          <input id="q" name="q" type="search" defaultValue={texto} placeholder="Nombre, correo o cargo" className="campo mt-1.5" />
        </div>
        <div>
          <label htmlFor="rol" className="block font-bold text-scout-oscuro">Rol</label>
          <select id="rol" name="rol" defaultValue={rol} className="campo mt-1.5">
            <option value="">Todos</option>
            {ROLES.map((r) => <option key={r} value={r}>{DATOS_ROL[r].nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="espacio" className="block font-bold text-scout-oscuro">Rama u organización</label>
          <select id="espacio" name="espacio" defaultValue={espacio} className="campo mt-1.5">
            <option value="">Todas</option>
            {(espacios ?? []).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="estado" className="block font-bold text-scout-oscuro">Estado</label>
          <select id="estado" name="estado" defaultValue={estado} className="campo mt-1.5">
            <option value="">Todas</option>
            <option value="activas">Activas</option>
            <option value="desactivadas">Desactivadas</option>
          </select>
        </div>
        <div className="flex gap-3 sm:col-span-2 xl:col-span-1">
          <button type="submit" className="btn btn-principal">Filtrar</button>
          {hayFiltros && <Link href="/admin/usuarios" className="btn btn-secundario">Limpiar</Link>}
        </div>
      </Form>

      {error && <Aviso tono="error">No se pudieron cargar las cuentas. Recarga la página.</Aviso>}

      <p role="status" className="font-bold text-gris">
        {lista.length === 1 ? "1 cuenta" : `${lista.length} cuentas`}{hayFiltros && ` de ${perfiles?.length ?? 0}`}
      </p>

      {lista.length === 0 ? (
        <EstadoVacio titulo={hayFiltros ? "Ninguna cuenta coincide con los filtros" : "Todavía no hay cuentas"} icono="usuarios">
          {hayFiltros ? "Prueba con otro texto o quita algún filtro." : "Crea la primera con «Crear cuenta»."}
        </EstadoVacio>
      ) : (
        <Tabla titulo="Cuentas del panel" encabezados={["Persona", "Rol", "Rama u organización", "Estado", "Última actividad", ""]}>
          {lista.map((p) => (
            <Fila key={p.id}>
              <Celda etiqueta="Persona" principal>
                <Link href={`/admin/usuarios/${p.id}`} className="font-bold text-scout underline-offset-4 hover:underline">
                  {p.nombre}
                </Link>
                {p.id === yo.id && <span className="ml-2 text-[0.9375rem] text-gris">(tú)</span>}
                <span className="block break-all text-[0.9375rem] text-gris">{p.correo}</span>
                {p.cargo && <span className="block text-[0.9375rem] text-gris">{p.cargo}</span>}
              </Celda>
              <Celda etiqueta="Rol"><EtiquetaRol rol={p.rol} /></Celda>
              <Celda etiqueta="Espacio">{p.espacio?.nombre ?? p.espacio_id}</Celda>
              <Celda etiqueta="Estado"><EstadoCuenta activo={p.activo} /></Celda>
              <Celda etiqueta="Última actividad">
                {p.ultima_actividad_en ? <time dateTime={p.ultima_actividad_en}>{fechaHora(p.ultima_actividad_en)}</time>
                  : <span className="text-gris">Sin actividad</span>}
              </Celda>
              <Celda etiqueta="Acciones">
                <Link href={`/admin/usuarios/${p.id}`} className="enlace whitespace-nowrap">
                  Editar<span className="sr-only"> a {p.nombre}</span>
                </Link>
              </Celda>
            </Fila>
          ))}
        </Tabla>
      )}
    </div>
  );
}
