"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { guardarEvento } from "@/app/admin/(panel)/calendario/acciones";
import { guardarAlbum } from "@/app/admin/(panel)/galeria/acciones";
import { guardarPublicacion } from "@/app/admin/(panel)/publicaciones/acciones";
import { sinEstado, type EstadoFormulario } from "@/lib/admin/formulario";
import type { EstadoContenido } from "@/lib/admin/permisos";
import { CATEGORIAS_EVENTO_NACIONAL, CATEGORIAS_PUBLICACION } from "@/lib/admin/validacion";
import { AreaTexto, BotonEnviar, Campo, Casilla, Selector } from "./Campos";
import EditorTexto from "./EditorTexto";
import SelectorFoto, { type OpcionFoto } from "./SelectorFoto";
import { Aviso } from "./ui";

export interface OpcionEspacioContenido { id: string; nombre: string }
type Valores = Record<string, string | null | undefined>;

/** Rama u organización: el admin elige; los demás publican solo en su espacio. */
function CampoEspacio({ espacios, valor, fijo, error, alCambiar }:
  { espacios: OpcionEspacioContenido[]; valor: string; fijo: boolean; error?: string; alCambiar?: (v: string) => void }) {
  if (fijo) {
    const nombre = espacios.find((e) => e.id === valor)?.nombre ?? valor;
    return (
      <div>
        <p className="font-bold text-scout-oscuro">Rama u organización responsable</p>
        <p className="mt-1.5 rounded-md bg-neutro px-3 py-2.5">{nombre}</p>
        <input type="hidden" name="espacio_id" value={valor} />
      </div>
    );
  }
  return (
    <Selector nombre="espacio_id" etiqueta="Rama u organización responsable" defaultValue={valor} error={error}
      onChange={(e) => alCambiar?.(e.target.value)} opciones={espacios.map((e) => ({ valor: e.id, texto: e.nombre }))} />
  );
}

/** Botón de envío con intención (publicar, enviar, borrador); se desactiva mientras se guarda. */
function BotonIntencion({ valor, principal = false, children }: { valor: string; principal?: boolean; children: React.ReactNode }) {
  const { pending, data } = useFormStatus();
  const esta = pending && data?.get("intencion") === valor;
  return (
    <button type="submit" name="intencion" value={valor} disabled={pending}
      className={`btn ${principal ? "btn-principal" : "btn-secundario"} disabled:cursor-wait disabled:opacity-70`}>
      {esta ? "Guardando…" : children}
    </button>
  );
}

/** Botones según el rol y el estado: el coordinador envía a revisión; el admin publica. */
function Botones({ esAdmin, estado, tipo, cancelar }: { esAdmin: boolean; estado?: EstadoContenido; tipo: "publicacion" | "evento"; cancelar: string }) {
  const publicado = estado && ["publicado", "programado", "archivado"].includes(estado);
  return (
    <div className="flex flex-wrap gap-3 border-t border-borde pt-5">
      {esAdmin && publicado && <BotonIntencion valor="guardar" principal>Guardar cambios</BotonIntencion>}
      {!publicado && (
        <>
          <BotonIntencion valor={esAdmin ? "publicar" : "revision"} principal>
            {esAdmin ? (tipo === "publicacion" ? "Publicar o programar" : "Publicar") : "Enviar a revisión"}
          </BotonIntencion>
          <BotonIntencion valor="borrador">Guardar borrador</BotonIntencion>
        </>
      )}
      <Link href={cancelar} className="btn btn-secundario">Cancelar</Link>
    </div>
  );
}

function Errores({ estado }: { estado: EstadoFormulario }) {
  if (estado.error) return <Aviso tono="error">{estado.error}</Aviso>;
  if (estado.errores && Object.keys(estado.errores).length) return <Aviso tono="error">Revisa los campos marcados.</Aviso>;
  return null;
}

// ── Publicaciones ───────────────────────────────────────────────────────────────────

export function FormularioPublicacion({ inicial, espacios, fotos, esAdmin, espacioFijo, estado: estadoActual }: {
  inicial: Valores & { espacio_id: string }; espacios: OpcionEspacioContenido[]; fotos: OpcionFoto[];
  esAdmin: boolean; espacioFijo: boolean; estado?: EstadoContenido;
}) {
  const [estado, enviar] = useActionState(guardarPublicacion, sinEstado);
  const v = { ...inicial, ...estado.valores };
  const e = estado.errores ?? {};
  return (
    <form action={enviar} className="grid gap-6" noValidate>
      {inicial.id && <input type="hidden" name="id" value={inicial.id} />}
      <Errores estado={estado} />
      <div className="tarjeta grid gap-5 p-5 lg:p-7">
        <Campo nombre="titulo" etiqueta="Título" required maxLength={200} defaultValue={v.titulo ?? ""} error={e.titulo} />
        <Campo nombre="subtitulo" etiqueta="Subtítulo (opcional)" maxLength={200} defaultValue={v.subtitulo ?? ""} error={e.subtitulo} />
        <AreaTexto nombre="resumen" etiqueta="Descripción" rows={3} maxLength={400} defaultValue={v.resumen ?? ""} error={e.resumen}
          ayuda="Dos o tres líneas que resumen la publicación. Aparecen en el listado de noticias y al compartir el enlace." />
        <EditorTexto nombre="cuerpo" etiqueta="Contenido" valor={v.cuerpo} error={e.cuerpo} />
      </div>
      <div className="tarjeta grid gap-5 p-5 md:grid-cols-2 lg:p-7">
        <Selector nombre="categoria" etiqueta="Categoría" defaultValue={v.categoria ?? "noticia"} error={e.categoria}
          opciones={Object.entries(CATEGORIAS_PUBLICACION).map(([valor, texto]) => ({ valor, texto }))} />
        <CampoEspacio espacios={espacios} valor={v.espacio_id ?? inicial.espacio_id} fijo={espacioFijo} error={e.espacio_id} />
        {esAdmin && (
          <Campo nombre="publicado_en" etiqueta="Fecha de publicación (hora de El Salvador)" type="datetime-local"
            defaultValue={v.publicado_en ?? ""} error={e.publicado_en} className="md:col-span-2"
            ayuda="Vacía: se publica al aprobar. Con una fecha futura queda programada y aparece sola a esa hora." />
        )}
        <div className="md:col-span-2">
          <SelectorFoto nombre="portada_id" etiqueta="Imagen de portada (opcional)" fotos={fotos} valor={v.portada_id} error={e.portada_id} />
        </div>
      </div>
      <Botones esAdmin={esAdmin} estado={estadoActual} tipo="publicacion" cancelar={inicial.id ? `/admin/publicaciones/${inicial.id}` : "/admin/publicaciones"} />
    </form>
  );
}

// ── Eventos ─────────────────────────────────────────────────────────────────────────

const NOMBRE_CATEGORIA: Record<(typeof CATEGORIAS_EVENTO_NACIONAL)[number], string> = {
  nacional: "Nacionales", adultos: "Adultos en el Movimiento Scout", todas: "Todas las ramas", internacional: "Internacional",
  "mundo-mejor": "Mundo Mejor", manada: "Manada", scouts: "Unidad Scout", caminantes: "Caminantes", rovers: "Rovers",
  "red-jovenes": "Red Nacional de Jóvenes",
};

export function FormularioEvento({ inicial, espacios, fotos, esAdmin, espacioFijo, estado: estadoActual }: {
  inicial: Valores & { espacio_id: string }; espacios: OpcionEspacioContenido[]; fotos: OpcionFoto[];
  esAdmin: boolean; espacioFijo: boolean; estado?: EstadoContenido;
}) {
  const [estado, enviar] = useActionState(guardarEvento, sinEstado);
  const v = { ...inicial, ...estado.valores };
  const e = estado.errores ?? {};
  const [espacio, setEspacio] = useState(v.espacio_id ?? inicial.espacio_id);
  const [inscripcion, setInscripcion] = useState(v.requiere_inscripcion === "on" || v.requiere_inscripcion === "true");
  return (
    <form action={enviar} className="grid gap-6" noValidate>
      {inicial.id && <input type="hidden" name="id" value={inicial.id} />}
      <Errores estado={estado} />
      <div className="tarjeta grid gap-5 p-5 md:grid-cols-2 lg:p-7">
        <Campo nombre="titulo" etiqueta="Nombre del evento" required maxLength={200} defaultValue={v.titulo ?? ""} error={e.titulo} className="md:col-span-2" />
        <AreaTexto nombre="descripcion" etiqueta="Descripción" rows={5} maxLength={4000} defaultValue={v.descripcion ?? ""} error={e.descripcion}
          className="md:col-span-2" ayuda="Qué se hará, a quién va dirigido y qué llevar." />
        <Campo nombre="inicia_en" etiqueta="Fecha de inicio" type="date" required defaultValue={v.inicia_en ?? ""} error={e.inicia_en} />
        <Campo nombre="termina_en" etiqueta="Fecha de finalización" type="date" required defaultValue={v.termina_en ?? ""} error={e.termina_en} />
        <Campo nombre="hora_inicio" etiqueta="Hora de inicio (opcional)" type="time" defaultValue={v.hora_inicio?.slice(0, 5) ?? ""} error={e.hora_inicio} />
        <Campo nombre="hora_fin" etiqueta="Hora de finalización (opcional)" type="time" defaultValue={v.hora_fin?.slice(0, 5) ?? ""} error={e.hora_fin} />
        <Campo nombre="lugar" etiqueta="Ubicación" maxLength={200} defaultValue={v.lugar ?? ""} error={e.lugar} className="md:col-span-2"
          ayuda="Lugar y municipio, por ejemplo: Parque Walter Thilo Deininger, La Libertad." />
        <p className="text-[0.9375rem] text-gris md:col-span-2">Fechas y horas en hora de El Salvador.</p>
      </div>
      <div className="tarjeta grid gap-5 p-5 md:grid-cols-2 lg:p-7">
        <CampoEspacio espacios={espacios} valor={espacio} fijo={espacioFijo} error={e.espacio_id} alCambiar={setEspacio} />
        {espacio === "nacional" ? (
          <Selector nombre="categoria" etiqueta="Categoría en el calendario" defaultValue={v.categoria ?? "nacional"} error={e.categoria}
            opciones={CATEGORIAS_EVENTO_NACIONAL.map((c) => ({ valor: c, texto: NOMBRE_CATEGORIA[c] }))}
            ayuda="Define el color y en qué página de rama aparece." />
        ) : <p className="self-end text-[0.9375rem] text-gris">El color del calendario es el de la rama u organización.</p>}
        <div className="md:col-span-2">
          <SelectorFoto nombre="imagen_id" etiqueta="Fotografía del evento (opcional)" fotos={fotos} valor={v.imagen_id} error={e.imagen_id} />
        </div>
      </div>
      <fieldset className="tarjeta grid gap-5 p-5 md:grid-cols-2 lg:p-7">
        <legend className="sr-only">Inscripción</legend>
        <div className="md:col-span-2">
          <Casilla nombre="requiere_inscripcion" etiqueta="Este evento requiere inscripción" checked={inscripcion}
            onChange={(ev) => setInscripcion(ev.target.checked)} />
        </div>
        {inscripcion && (
          <>
            <Campo nombre="inscripcion_url" etiqueta="Enlace del formulario (opcional)" type="url" placeholder="https://forms.office.com/…"
              defaultValue={v.inscripcion_url ?? ""} error={e.inscripcion_url} className="md:col-span-2"
              ayuda="Sirve un formulario gratuito de Microsoft Forms con la cuenta de Outlook." />
            <AreaTexto nombre="inscripcion_detalle" etiqueta="Cómo inscribirse" rows={3} maxLength={600}
              defaultValue={v.inscripcion_detalle ?? ""} error={e.inscripcion_detalle} className="md:col-span-2"
              ayuda="Requisitos, costo y a quién escribir. Si no hay enlace, esto es obligatorio." />
            <Campo nombre="inscripcion_hasta" etiqueta="Fecha límite (opcional)" type="date" defaultValue={v.inscripcion_hasta ?? ""} error={e.inscripcion_hasta} />
            <Campo nombre="cupos" etiqueta="Cupos (opcional)" type="number" min={1} inputMode="numeric" defaultValue={v.cupos ?? ""} error={e.cupos} />
          </>
        )}
      </fieldset>
      <Botones esAdmin={esAdmin} estado={estadoActual} tipo="evento" cancelar={inicial.id ? `/admin/calendario/${inicial.id}` : "/admin/calendario"} />
    </form>
  );
}

// ── Álbumes ─────────────────────────────────────────────────────────────────────────

export function FormularioAlbum({ inicial, espacios, eventos, espacioFijo }: {
  inicial: Valores & { espacio_id: string }; espacios: OpcionEspacioContenido[];
  eventos: { id: string; titulo: string; espacio_id: string; inicia_en: string }[]; espacioFijo: boolean;
}) {
  const [estado, enviar] = useActionState(guardarAlbum, sinEstado);
  const v = { ...inicial, ...estado.valores };
  const e = estado.errores ?? {};
  const [espacio, setEspacio] = useState(v.espacio_id ?? inicial.espacio_id);
  const opcionesEvento = eventos.filter((ev) => ev.espacio_id === espacio || espacio === "nacional");
  return (
    <form action={enviar} className="tarjeta grid gap-5 p-5 md:grid-cols-2 lg:p-7" noValidate>
      {inicial.id && <input type="hidden" name="id" value={inicial.id} />}
      <div className="md:col-span-2"><Errores estado={estado} /></div>
      <Campo nombre="titulo" etiqueta="Título del álbum" required maxLength={160} defaultValue={v.titulo ?? ""} error={e.titulo} className="md:col-span-2" />
      <AreaTexto nombre="descripcion" etiqueta="Descripción (opcional)" rows={3} maxLength={1000} defaultValue={v.descripcion ?? ""}
        error={e.descripcion} className="md:col-span-2" />
      <Campo nombre="fecha" etiqueta="Fecha de la actividad" type="date" required defaultValue={v.fecha ?? ""} error={e.fecha} />
      <CampoEspacio espacios={espacios} valor={espacio} fijo={espacioFijo || Boolean(inicial.id)} error={e.espacio_id} alCambiar={setEspacio} />
      <Selector nombre="evento_id" etiqueta="Evento relacionado (opcional)" vacio="Ninguno" defaultValue={v.evento_id ?? ""} error={e.evento_id}
        className="md:col-span-2" opciones={opcionesEvento.map((ev) => ({ valor: ev.id, texto: `${ev.titulo} (${ev.inicia_en})` }))} />
      <div className="flex flex-wrap gap-3 md:col-span-2">
        <BotonEnviar>{inicial.id ? "Guardar cambios" : "Crear álbum"}</BotonEnviar>
        <Link href={inicial.id ? `/admin/galeria/${inicial.id}` : "/admin/galeria"} className="btn btn-secundario">Cancelar</Link>
      </div>
    </form>
  );
}
