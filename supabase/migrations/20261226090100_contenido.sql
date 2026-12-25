-- Etapa 2 del panel: publicaciones, calendario y galería fotográfica.
-- Reglas de privacidad de la galería (actividades con menores de edad):
--   · Toda foto entra como «pendiente» y se guarda en un depósito privado.
--   · Solo el administrador nacional la aprueba, y la base exige la lista de control:
--     política de protección revisada y, si aparecen menores identificables, autorización confirmada.
--   · Solo las fotos aprobadas pasan al depósito público; al retirarlas vuelven al privado.

-- ── Galería ─────────────────────────────────────────────────────────────────────────

create type public.estado_foto as enum ('pendiente', 'aprobada', 'rechazada');

create table public.albumes (
  id uuid primary key default gen_random_uuid(),
  espacio_id text not null references public.espacios (id),
  titulo text not null check (length(trim(titulo)) between 3 and 160),
  descripcion text check (descripcion is null or length(descripcion) <= 1000),
  fecha date not null,
  evento_id uuid references public.eventos (id) on delete set null,
  autor_id uuid references public.perfiles (id) on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index albumes_espacio_fecha_idx on public.albumes (espacio_id, fecha desc);
create index albumes_evento_idx on public.albumes (evento_id);
create trigger albumes_actualizado before update on public.albumes
  for each row execute function public.tocar_actualizado_en();

-- Cada foto guarda dos versiones WebP sin metadatos (grande.webp y mini.webp) en
-- galeria-privada/<espacio>/<id>/ mientras no esté aprobada, y en galeria/<id>/ cuando lo está.
create table public.fotos (
  id uuid primary key default gen_random_uuid(),
  espacio_id text not null references public.espacios (id),
  -- Sin álbum: imagen de portada de una publicación o de un evento.
  album_id uuid references public.albumes (id) on delete cascade,
  texto_alternativo text not null check (length(trim(texto_alternativo)) between 3 and 300),
  titulo text check (titulo is null or length(titulo) <= 160),
  descripcion text check (descripcion is null or length(descripcion) <= 600),
  ancho integer not null check (ancho > 0),
  alto integer not null check (alto > 0),
  bytes integer not null check (bytes > 0),
  tomada_en date,
  destacada boolean not null default false,
  estado public.estado_foto not null default 'pendiente',
  menores_identificables boolean not null default true,
  consentimiento_confirmado boolean not null default false,
  politica_revisada boolean not null default false,
  motivo_rechazo text check (motivo_rechazo is null or length(motivo_rechazo) <= 300),
  subida_por uuid references public.perfiles (id) on delete set null,
  revisada_por uuid references public.perfiles (id) on delete set null,
  revisada_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  -- Ninguna foto se publica sin la revisión completa.
  constraint fotos_aprobacion_segura check (
    estado <> 'aprobada'
    or (politica_revisada and revisada_en is not null and (not menores_identificables or consentimiento_confirmado))
  )
);
create index fotos_album_idx on public.fotos (album_id, destacada desc, creado_en);
create index fotos_espacio_estado_idx on public.fotos (espacio_id, estado);
create trigger fotos_actualizado before update on public.fotos
  for each row execute function public.tocar_actualizado_en();

-- ── Publicaciones ───────────────────────────────────────────────────────────────────
-- «resumen» es la descripción breve y «cuerpo» el contenido con formato (Markdown limitado).

alter table public.publicaciones
  add column subtitulo text check (subtitulo is null or length(subtitulo) <= 200),
  add column categoria text not null default 'noticia'
    check (categoria in ('noticia', 'convocatoria', 'comunicado', 'cronica')),
  add column portada_id uuid references public.fotos (id) on delete set null,
  add column revisado_en timestamptz,
  add constraint publicaciones_cuerpo_largo check (cuerpo is null or length(cuerpo) <= 50000),
  add constraint publicaciones_fecha_publicacion
    check (estado not in ('publicado', 'programado') or publicado_en is not null);

-- ── Eventos ─────────────────────────────────────────────────────────────────────────
-- Fechas y horas son locales de El Salvador (UTC−6, sin horario de verano).

alter table public.eventos
  add column categoria text not null default 'nacional' check (categoria in (
    'nacional', 'adultos', 'todas', 'internacional', 'mundo-mejor',
    'manada', 'scouts', 'caminantes', 'rovers', 'red-jovenes')),
  add column hora_inicio time,
  add column hora_fin time,
  add column imagen_id uuid references public.fotos (id) on delete set null,
  add column cancelado boolean not null default false,
  add column motivo_cancelacion text check (motivo_cancelacion is null or length(motivo_cancelacion) <= 300),
  add column requiere_inscripcion boolean not null default false,
  add column inscripcion_detalle text check (inscripcion_detalle is null or length(inscripcion_detalle) <= 600),
  add column inscripcion_hasta date,
  add column cupos integer check (cupos is null or cupos > 0),
  add column revisado_por uuid references public.perfiles (id) on delete set null,
  add column revisado_en timestamptz,
  add column motivo_rechazo text,
  add column publicado_en timestamptz,
  add constraint eventos_textos check (
    (descripcion is null or length(descripcion) <= 4000) and (lugar is null or length(lugar) <= 200)),
  add constraint eventos_horas check (
    hora_fin is null or hora_inicio is null or termina_en > inicia_en or hora_fin >= hora_inicio),
  add constraint eventos_inscripcion check (
    not requiere_inscripcion or inscripcion_url is not null or inscripcion_detalle is not null),
  add constraint eventos_cancelacion check (cancelado or motivo_cancelacion is null);

-- La categoría del calendario sale del espacio; solo el nivel nacional la elige.
create function privado.categoria_evento() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  tipo public.tipo_espacio;
begin
  select e.tipo into tipo from public.espacios e where e.id = new.espacio_id;
  if tipo = 'rama' then
    new.categoria := new.espacio_id;
  elsif new.espacio_id = 'red-nacional-de-jovenes' then
    new.categoria := 'red-jovenes';
  elsif tipo = 'organizacion' then
    new.categoria := 'nacional';
  end if;
  return new;
end $$;
create trigger eventos_categoria before insert or update on public.eventos
  for each row execute function privado.categoria_evento();

-- ── Revisión del contenido ──────────────────────────────────────────────────────────
-- Reemplaza la versión de la etapa 1: ahora cubre la revisión de eventos y las programadas.

create or replace function privado.proteger_contenido() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if privado.es_servicio() or privado.es_admin() then
    if new.estado in ('publicado', 'programado') then
      if tg_op = 'INSERT' or old.estado not in ('publicado', 'programado') then
        new.revisado_por := coalesce(auth.uid(), new.revisado_por);
        new.revisado_en := now();
      end if;
      new.publicado_en := coalesce(new.publicado_en, now());
      new.motivo_rechazo := null;
      -- Con fecha futura queda programada; los eventos no se programan.
      if tg_table_name = 'publicaciones' and new.publicado_en > now() then
        new.estado := 'programado';
      else
        new.estado := 'publicado';
      end if;
    elsif new.estado = 'rechazado' and (tg_op = 'INSERT' or old.estado <> 'rechazado') then
      new.revisado_por := coalesce(auth.uid(), new.revisado_por);
      new.revisado_en := now();
    end if;
    return new;
  end if;
  -- Quien no es admin no firma como otro autor ni toca los campos de revisión.
  if tg_op = 'INSERT' then
    new.autor_id := auth.uid();
    new.revisado_por := null;
    new.revisado_en := null;
    new.motivo_rechazo := null;
    new.publicado_en := null;
  else
    new.autor_id := old.autor_id;
    new.revisado_por := old.revisado_por;
    new.revisado_en := old.revisado_en;
    new.motivo_rechazo := old.motivo_rechazo;
    new.publicado_en := old.publicado_en;
  end if;
  return new;
end $$;

-- Coherencia de la galería: la foto hereda el espacio del álbum y solo el admin la revisa.
create function privado.proteger_galeria() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  espacio_album text;
  espacio_evento text;
  admin boolean := privado.es_servicio() or privado.es_admin();
begin
  if tg_table_name = 'albumes' then
    if tg_op = 'UPDATE' then
      new.espacio_id := old.espacio_id;
    end if;
    if new.evento_id is not null and not admin then
      select e.espacio_id into espacio_evento from public.eventos e where e.id = new.evento_id;
      if espacio_evento is distinct from new.espacio_id then
        raise exception 'El evento pertenece a otro espacio' using errcode = 'insufficient_privilege';
      end if;
    end if;
    if not admin then
      new.autor_id := case when tg_op = 'INSERT' then auth.uid() else old.autor_id end;
    end if;
    return new;
  end if;

  -- fotos
  if new.album_id is not null then
    select a.espacio_id into espacio_album from public.albumes a where a.id = new.album_id;
    new.espacio_id := espacio_album;
  end if;
  if tg_op = 'UPDATE' and new.espacio_id <> old.espacio_id then
    raise exception 'La foto no puede pasar a otro espacio' using errcode = 'check_violation';
  end if;

  if admin then
    if new.estado <> 'pendiente' and (tg_op = 'INSERT' or new.estado <> old.estado) then
      new.revisada_por := coalesce(auth.uid(), new.revisada_por);
      new.revisada_en := now();
    end if;
    if new.estado = 'aprobada' then
      new.motivo_rechazo := null;
    end if;
    return new;
  end if;

  -- Coordinadores y organizaciones: lo que suben o corrigen vuelve a revisión.
  new.estado := 'pendiente';
  if tg_op = 'INSERT' then
    new.subida_por := auth.uid();
    new.politica_revisada := false;
    new.revisada_por := null;
    new.revisada_en := null;
    new.motivo_rechazo := null;
  else
    new.subida_por := old.subida_por;
    new.politica_revisada := old.politica_revisada;
    new.revisada_por := old.revisada_por;
    new.revisada_en := old.revisada_en;
    new.motivo_rechazo := old.motivo_rechazo;
  end if;
  return new;
end $$;
create trigger albumes_proteger before insert or update on public.albumes
  for each row execute function privado.proteger_galeria();
create trigger fotos_proteger before insert or update on public.fotos
  for each row execute function privado.proteger_galeria();

-- Cancelar un evento ya publicado: lo puede hacer su propio espacio sin pasar por revisión,
-- porque avisa a las familias. Lo demás de un evento publicado lo cambia el nivel nacional.
create function public.cancelar_evento(evento uuid, motivo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if motivo is null or length(trim(motivo)) < 3 or length(motivo) > 300 then
    raise exception 'Escribe el motivo de la cancelación' using errcode = 'check_violation';
  end if;
  update public.eventos e set cancelado = true, motivo_cancelacion = trim(motivo)
    where e.id = evento and e.estado = 'publicado' and not e.cancelado and privado.gestiona(e.espacio_id);
  if not found then
    raise exception 'No puedes cancelar este evento' using errcode = 'insufficient_privilege';
  end if;
end $$;
revoke execute on function public.cancelar_evento(uuid, text) from public, anon;
grant execute on function public.cancelar_evento(uuid, text) to authenticated;

-- ── Bitácora ────────────────────────────────────────────────────────────────────────

create or replace function privado.registrar_cambio() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  fila jsonb := to_jsonb(coalesce(new, old));
  anterior jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) end;
  actor uuid := auth.uid();
  accion text;
  espacio text := fila ->> 'espacio_id';
begin
  accion := case
    when tg_op = 'INSERT' then 'crear'
    when tg_op = 'DELETE' then 'eliminar'
    when (fila ->> 'cancelado') = 'true' and (anterior ->> 'cancelado') = 'false' then 'cancelar'
    when (anterior ->> 'estado') is distinct from (fila ->> 'estado') then 'cambiar_estado'
    else 'editar'
  end;
  if tg_table_name = 'inscripciones' then
    select e.espacio_id into espacio from public.eventos e where e.id = (fila ->> 'evento_id')::uuid;
  end if;
  insert into public.actividad (actor_id, actor_nombre, espacio_id, accion, entidad, entidad_id, detalle)
  values (
    actor,
    (select p.nombre from public.perfiles p where p.id = actor),
    espacio,
    accion,
    tg_table_name,
    fila ->> 'id',
    jsonb_strip_nulls(jsonb_build_object(
      'titulo', case when tg_table_name <> 'inscripciones'
        then coalesce(fila ->> 'titulo', fila ->> 'nombre', fila ->> 'texto_alternativo') end,
      'estado', fila ->> 'estado',
      'estado_anterior', anterior ->> 'estado'
    ))
  );
  return null;
end $$;

create trigger albumes_actividad after insert or update or delete on public.albumes
  for each row execute function privado.registrar_cambio();
-- De las fotos se registra la revisión y el borrado; subir 40 fotos no llena la bitácora.
create trigger fotos_actividad_revision after update on public.fotos
  for each row when (old.estado is distinct from new.estado) execute function privado.registrar_cambio();
create trigger fotos_actividad_borrado after delete on public.fotos
  for each row execute function privado.registrar_cambio();

-- ── Permisos ────────────────────────────────────────────────────────────────────────

alter table public.albumes enable row level security;
alter table public.fotos enable row level security;

-- Lo público es «publicado» o «programado» cuya hora ya llegó.
drop policy "publicaciones: publicadas" on public.publicaciones;
create policy "publicaciones: publicadas" on public.publicaciones
  for select to anon, authenticated using (estado in ('publicado', 'programado') and publicado_en <= now());

-- Quien no es admin puede borrar sus borradores y lo que le rechazaron.
drop policy "publicaciones: eliminar" on public.publicaciones;
create policy "publicaciones: eliminar" on public.publicaciones
  for delete to authenticated
  using ((select privado.es_admin()) or (privado.gestiona(espacio_id) and estado in ('borrador', 'rechazado')));
drop policy "eventos: eliminar" on public.eventos;
create policy "eventos: eliminar" on public.eventos
  for delete to authenticated
  using ((select privado.es_admin()) or (privado.gestiona(espacio_id) and estado in ('borrador', 'rechazado')));

-- Visitantes: solo las columnas que se muestran en el sitio (sin autores ni datos de revisión).
revoke all on public.publicaciones, public.eventos, public.albumes, public.fotos from anon;
grant select (id, espacio_id, titulo, subtitulo, slug, resumen, cuerpo, categoria, portada_id, estado,
  publicado_en, creado_en, actualizado_en) on public.publicaciones to anon;
grant select (id, espacio_id, titulo, descripcion, lugar, inicia_en, termina_en, hora_inicio, hora_fin,
  categoria, imagen_id, estado, cancelado, motivo_cancelacion, requiere_inscripcion, inscripcion_url,
  inscripcion_detalle, inscripcion_hasta, cupos, publicado_en, actualizado_en) on public.eventos to anon;
grant select (id, espacio_id, titulo, descripcion, fecha, evento_id, creado_en) on public.albumes to anon;
grant select (id, espacio_id, album_id, texto_alternativo, titulo, descripcion, ancho, alto, tomada_en,
  destacada, estado, creado_en) on public.fotos to anon;

-- Los nombres de las ramas y organizaciones son públicos.
grant select (id, nombre, tipo, activo) on public.espacios to anon;
create policy "espacios: públicos" on public.espacios for select to anon using (activo);

-- Álbumes: públicos cuando tienen al menos una foto aprobada.
create policy "albumes: públicos" on public.albumes
  for select to anon, authenticated
  using (exists (select 1 from public.fotos f where f.album_id = albumes.id and f.estado = 'aprobada'));
create policy "albumes: su espacio" on public.albumes
  for select to authenticated using (privado.gestiona(espacio_id));
create policy "albumes: crear" on public.albumes
  for insert to authenticated with check (privado.gestiona(espacio_id));
create policy "albumes: editar" on public.albumes
  for update to authenticated using (privado.gestiona(espacio_id)) with check (privado.gestiona(espacio_id));
create policy "albumes: eliminar" on public.albumes
  for delete to authenticated using (
    (select privado.es_admin())
    or (privado.gestiona(espacio_id)
        and not exists (select 1 from public.fotos f where f.album_id = albumes.id and f.estado = 'aprobada'))
  );

-- Fotos: las aprobadas son públicas; las demás, solo de su espacio.
create policy "fotos: aprobadas" on public.fotos
  for select to anon, authenticated using (estado = 'aprobada');
create policy "fotos: su espacio" on public.fotos
  for select to authenticated using (privado.gestiona(espacio_id));
create policy "fotos: subir" on public.fotos
  for insert to authenticated with check (privado.gestiona(espacio_id));
create policy "fotos: editar" on public.fotos
  for update to authenticated
  using ((select privado.es_admin()) or (privado.gestiona(espacio_id) and estado in ('pendiente', 'rechazada')))
  with check ((select privado.es_admin()) or (privado.gestiona(espacio_id) and estado = 'pendiente'));
create policy "fotos: eliminar" on public.fotos
  for delete to authenticated
  using ((select privado.es_admin()) or (privado.gestiona(espacio_id) and estado <> 'aprobada'));

-- ── Almacenamiento ──────────────────────────────────────────────────────────────────
-- galeria-privada: fotos sin aprobar; cada espacio solo ve y sube en su carpeta.
-- galeria: pública, solo fotos aprobadas. Nadie escribe ahí con su sesión: lo hace el servidor
-- después de comprobar la aprobación en la base.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('galeria-privada', 'galeria-privada', false, 5242880, array['image/webp']),
  ('galeria', 'galeria', true, 5242880, array['image/webp'])
on conflict (id) do nothing;

create policy "galería privada: ver su espacio" on storage.objects
  for select to authenticated
  using (bucket_id = 'galeria-privada' and privado.gestiona((storage.foldername(name))[1]));
create policy "galería privada: subir en su espacio" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'galeria-privada' and privado.gestiona((storage.foldername(name))[1]));
create policy "galería privada: borrar de su espacio" on storage.objects
  for delete to authenticated
  using (bucket_id = 'galeria-privada' and privado.gestiona((storage.foldername(name))[1]));
