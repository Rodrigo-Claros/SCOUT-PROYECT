import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Aviso, CabeceraPanel, EstadoVacio, Pastilla, fechaCorta } from "@/components/admin/ui";
import { aviso } from "@/lib/admin/contenido";
import { puedePublicar } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";
import { urlsFotos } from "@/lib/galeria/servidor";

export const metadata: Metadata = { title: "Galería" };

export default async function PaginaGaleria({ searchParams }: PageProps<"/admin/galeria">) {
  const { supabase, perfil } = await exigirModulo("galeria");
  const esAdmin = puedePublicar(perfil);
  const p = await searchParams;
  const espacio = typeof p.espacio === "string" ? p.espacio : "";
  const evento = typeof p.evento === "string" ? p.evento : "";
  const anio = typeof p.anio === "string" && /^\d{4}$/.test(p.anio) ? p.anio : "";

  let consulta = supabase.from("albumes")
    .select("id, titulo, fecha, espacio_id, evento_id, espacio:espacios(nombre), evento:eventos(titulo), fotos(id, espacio_id, estado, destacada)")
    .order("fecha", { ascending: false }).limit(300);
  if (!esAdmin) consulta = consulta.eq("espacio_id", perfil.espacio_id);
  const [{ data, error }, { data: espacios }, pendientes] = await Promise.all([
    consulta,
    esAdmin ? supabase.from("espacios").select("id, nombre").order("nombre") : { data: [] },
    supabase.from("fotos").select("id", { count: "exact", head: true }).eq("estado", "pendiente"),
  ]);
  const todos = data ?? [];
  const albumes = todos.filter((a) => (!espacio || a.espacio_id === espacio) && (!evento || a.evento_id === evento)
    && (!anio || a.fecha.startsWith(anio)));
  const portadas = albumes.map((a) => a.fotos.find((f) => f.destacada) ?? a.fotos[0]).filter((f) => f !== undefined);
  const urls = await urlsFotos(supabase, portadas);
  const eventos = [...new Map(todos.filter((a) => a.evento_id).map((a) => [a.evento_id!, a.evento?.titulo ?? ""]))];
  const anios = [...new Set(todos.map((a) => a.fecha.slice(0, 4)))];

  return (
    <div className="grid gap-7">
      <CabeceraPanel titulo="Galería" bajada="Álbumes de fotos por actividad. Ninguna foto se publica sola: el nivel nacional revisa cada una antes de mostrarla.">
        {esAdmin && <Link href="/admin/galeria/revision" className="btn btn-secundario">Por revisar ({pendientes.count ?? 0})</Link>}
        <Link href="/admin/galeria/nuevo" className="btn btn-principal">Nuevo álbum</Link>
      </CabeceraPanel>
      {aviso(p.aviso) && <Aviso tono="exito">{aviso(p.aviso)}</Aviso>}
      {error && <Aviso tono="error">No se pudieron cargar los álbumes. Recarga la página.</Aviso>}
      {!esAdmin && (pendientes.count ?? 0) > 0 && <Aviso>{pendientes.count} {pendientes.count === 1 ? "foto tuya espera" : "fotos de tu espacio esperan"} la revisión del nivel nacional.</Aviso>}

      <Form action="/admin/galeria" className="tarjeta grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_10rem_auto] lg:items-end">
        {esAdmin && (
          <div>
            <label htmlFor="espacio" className="block font-bold text-scout-oscuro">Rama u organización</label>
            <select id="espacio" name="espacio" defaultValue={espacio} className="campo mt-1.5">
              <option value="">Todas</option>
              {(espacios ?? []).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="evento" className="block font-bold text-scout-oscuro">Evento</label>
          <select id="evento" name="evento" defaultValue={evento} className="campo mt-1.5">
            <option value="">Todos</option>
            {eventos.map(([id, t]) => <option key={id} value={id}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="anio" className="block font-bold text-scout-oscuro">Año</label>
          <select id="anio" name="anio" defaultValue={anio} className="campo mt-1.5">
            <option value="">Todos</option>
            {anios.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <button type="submit" className="btn btn-secundario">Filtrar</button>
      </Form>

      {albumes.length === 0 ? (
        <EstadoVacio titulo={todos.length ? "No hay álbumes con estos filtros" : "Todavía no hay álbumes"} icono="archivo">
          {todos.length ? <Link href="/admin/galeria" className="enlace">Quitar filtros</Link> : "Crea un álbum por actividad y sube sus fotos."}
        </EstadoVacio>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {albumes.map((a) => {
            const portada = a.fotos.find((f) => f.destacada) ?? a.fotos[0];
            const mini = portada ? urls.get(portada.id)?.mini : null;
            const porEstado = (e: string) => a.fotos.filter((f) => f.estado === e).length;
            return (
              <li key={a.id} className="tarjeta overflow-hidden">
                <Link href={`/admin/galeria/${a.id}`} className="group block">
                  {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel */}
                  {mini ? <img src={mini} alt="" className="aspect-[4/3] w-full bg-lavanda object-cover" loading="lazy" />
                    : <span className="flex aspect-[4/3] items-center justify-center bg-neutro text-gris">Sin fotos</span>}
                  <span className="block p-4">
                    <span className="block text-sm font-bold text-scout-medio">{a.espacio?.nombre} · {fechaCorta(a.fecha)}</span>
                    <span className="titulo-bloque mt-1 block group-hover:underline">{a.titulo}</span>
                    {a.evento && <span className="block text-sm text-gris">{a.evento.titulo}</span>}
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      <Pastilla tono="verde">{porEstado("aprobada")} publicadas</Pastilla>
                      {porEstado("pendiente") > 0 && <Pastilla tono="naranja">{porEstado("pendiente")} por revisar</Pastilla>}
                      {porEstado("rechazada") > 0 && <Pastilla tono="rojo">{porEstado("rechazada")} no aprobadas</Pastilla>}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
