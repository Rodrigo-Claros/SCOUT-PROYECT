-- Permisos reales en la base de datos (RLS). El servidor de Next también verifica cada acción,
-- pero aunque alguien llame a la API directamente con su sesión, estas políticas deciden.

-- Esquema no expuesto por la API: las funciones de ayuda no se pueden llamar como RPC.
create schema privado;
grant usage on schema privado to authenticated;

-- ¿La petición viene del servidor (clave secreta) o de una conexión directa a la base?
create function privado.es_servicio() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(auth.role(), 'service_role') = 'service_role'
$$;

create function privado.es_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.perfiles p
    where p.id = (select auth.uid()) and p.activo and p.rol = 'admin_nacional'
  )
$$;

create function privado.mi_espacio() returns text
language sql stable security definer set search_path = '' as $$
  select p.espacio_id from public.perfiles p where p.id = (select auth.uid()) and p.activo
$$;

-- El admin nacional gestiona todo; los demás, solo su propio espacio. Cuentas inactivas: nada.
create function privado.gestiona(espacio text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.perfiles p
    where p.id = (select auth.uid()) and p.activo
      and (p.rol = 'admin_nacional' or p.espacio_id = espacio)
  )
$$;

revoke execute on all functions in schema privado from public, anon;
grant execute on all functions in schema privado to authenticated;

-- ── Reglas de integridad que valen para todos, incluido el servidor ─────────────────

-- El rol debe corresponder al tipo de espacio; el correo no cambia fuera del servidor.
create function privado.validar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  tipo public.tipo_espacio;
begin
  select e.tipo into tipo from public.espacios e where e.id = new.espacio_id;
  if (new.rol = 'admin_nacional' and tipo is distinct from 'nacional')
     or (new.rol = 'coordinador_rama' and tipo is distinct from 'rama')
     or (new.rol = 'organizacion' and tipo is distinct from 'organizacion') then
    raise exception 'El rol % no corresponde al espacio %', new.rol, new.espacio_id
      using errcode = 'check_violation';
  end if;
  new.correo := lower(trim(new.correo));
  if tg_op = 'UPDATE' then
    if new.id <> old.id then
      raise exception 'No se puede cambiar el identificador' using errcode = 'check_violation';
    end if;
    if new.correo <> old.correo and not privado.es_servicio() then
      raise exception 'El correo solo se cambia desde el servidor' using errcode = 'insufficient_privilege';
    end if;
    if not privado.es_servicio() then
      new.creado_por := old.creado_por;
    end if;
  elsif not privado.es_servicio() then
    new.creado_por := auth.uid();
  end if;
  return new;
end $$;
create trigger perfiles_validar before insert or update on public.perfiles
  for each row execute function privado.validar_perfil();

-- Siempre debe quedar al menos un administrador nacional activo.
create function privado.proteger_ultimo_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.rol = 'admin_nacional' and old.activo
     and (tg_op = 'DELETE' or new.rol <> 'admin_nacional' or not new.activo) then
    if not exists (
      select 1 from public.perfiles p
      where p.rol = 'admin_nacional' and p.activo and p.id <> old.id
    ) then
      raise exception 'Debe quedar al menos un administrador nacional activo'
        using errcode = 'check_violation';
    end if;
  end if;
  return coalesce(new, old);
end $$;
create trigger perfiles_ultimo_admin before update or delete on public.perfiles
  for each row execute function privado.proteger_ultimo_admin();

-- Quien no es admin no puede firmar como otro autor ni tocar los campos de revisión.
create function privado.proteger_contenido() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if privado.es_servicio() or privado.es_admin() then
    if tg_table_name = 'publicaciones' and new.estado = 'publicado'
       and (tg_op = 'INSERT' or old.estado <> 'publicado') then
      new.publicado_en := coalesce(new.publicado_en, now());
    end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.autor_id := auth.uid();
  else
    new.autor_id := old.autor_id;
  end if;
  if tg_table_name = 'publicaciones' then
    if tg_op = 'INSERT' then
      new.revisado_por := null;
      new.motivo_rechazo := null;
      new.publicado_en := null;
    else
      new.revisado_por := old.revisado_por;
      new.motivo_rechazo := old.motivo_rechazo;
      new.publicado_en := old.publicado_en;
    end if;
  end if;
  return new;
end $$;
create trigger publicaciones_proteger before insert or update on public.publicaciones
  for each row execute function privado.proteger_contenido();
create trigger eventos_proteger before insert or update on public.eventos
  for each row execute function privado.proteger_contenido();

-- ── Políticas por tabla ─────────────────────────────────────────────────────────────

alter table public.espacios enable row level security;
alter table public.perfiles enable row level security;
alter table public.publicaciones enable row level security;
alter table public.eventos enable row level security;
alter table public.cursos enable row level security;
alter table public.inscripciones enable row level security;
alter table public.actividad enable row level security;

-- Datos de personas: nada para visitantes anónimos.
revoke all on public.espacios, public.perfiles, public.inscripciones, public.actividad from anon;
-- La bitácora no se escribe desde la API: solo triggers y el servidor.
revoke insert, update, delete, truncate on public.actividad from authenticated;

-- Espacios
create policy "espacios: leer con sesión" on public.espacios
  for select to authenticated using (true);
create policy "espacios: admin crea" on public.espacios
  for insert to authenticated with check ((select privado.es_admin()));
create policy "espacios: admin edita" on public.espacios
  for update to authenticated using ((select privado.es_admin())) with check ((select privado.es_admin()));

-- Perfiles: cada quien ve el suyo; solo el admin nacional ve y cambia los demás.
create policy "perfiles: ver el propio o admin" on public.perfiles
  for select to authenticated using (id = (select auth.uid()) or (select privado.es_admin()));
create policy "perfiles: admin crea" on public.perfiles
  for insert to authenticated with check ((select privado.es_admin()));
create policy "perfiles: admin edita" on public.perfiles
  for update to authenticated using ((select privado.es_admin())) with check ((select privado.es_admin()));
create policy "perfiles: admin elimina" on public.perfiles
  for delete to authenticated using ((select privado.es_admin()));

-- Publicaciones: lo publicado es público; borradores y pendientes, solo su espacio.
-- Solo el admin nacional publica: los demás envían a revisión.
create policy "publicaciones: publicadas" on public.publicaciones
  for select to anon, authenticated using (estado = 'publicado');
create policy "publicaciones: su espacio" on public.publicaciones
  for select to authenticated using (privado.gestiona(espacio_id));
create policy "publicaciones: crear" on public.publicaciones
  for insert to authenticated with check (
    privado.gestiona(espacio_id)
    and ((select privado.es_admin()) or estado in ('borrador', 'en_revision'))
  );
create policy "publicaciones: editar" on public.publicaciones
  for update to authenticated
  using ((select privado.es_admin())
    or (privado.gestiona(espacio_id) and estado in ('borrador', 'en_revision', 'rechazado')))
  with check ((select privado.es_admin())
    or (privado.gestiona(espacio_id) and estado in ('borrador', 'en_revision')));
create policy "publicaciones: eliminar" on public.publicaciones
  for delete to authenticated
  using ((select privado.es_admin()) or (privado.gestiona(espacio_id) and estado = 'borrador'));

-- Eventos: mismas reglas que las publicaciones.
create policy "eventos: publicados" on public.eventos
  for select to anon, authenticated using (estado = 'publicado');
create policy "eventos: su espacio" on public.eventos
  for select to authenticated using (privado.gestiona(espacio_id));
create policy "eventos: crear" on public.eventos
  for insert to authenticated with check (
    privado.gestiona(espacio_id)
    and ((select privado.es_admin()) or estado in ('borrador', 'en_revision'))
  );
create policy "eventos: editar" on public.eventos
  for update to authenticated
  using ((select privado.es_admin())
    or (privado.gestiona(espacio_id) and estado in ('borrador', 'en_revision', 'rechazado')))
  with check ((select privado.es_admin())
    or (privado.gestiona(espacio_id) and estado in ('borrador', 'en_revision')));
create policy "eventos: eliminar" on public.eventos
  for delete to authenticated
  using ((select privado.es_admin()) or (privado.gestiona(espacio_id) and estado = 'borrador'));

-- Cursos: información pública; solo el admin nacional los administra.
create policy "cursos: leer" on public.cursos
  for select to anon, authenticated using (true);
create policy "cursos: admin crea" on public.cursos
  for insert to authenticated with check ((select privado.es_admin()));
create policy "cursos: admin edita" on public.cursos
  for update to authenticated using ((select privado.es_admin())) with check ((select privado.es_admin()));
create policy "cursos: admin elimina" on public.cursos
  for delete to authenticated using ((select privado.es_admin()));

-- Inscripciones: el admin nacional ve todas; cada espacio, solo las de sus eventos.
-- El formulario público de inscripción se agrega en la fase de cursos e inscripciones.
create policy "inscripciones: ver" on public.inscripciones
  for select to authenticated using (
    (select privado.es_admin())
    or exists (select 1 from public.eventos e where e.id = evento_id and privado.gestiona(e.espacio_id))
  );
create policy "inscripciones: cambiar estado" on public.inscripciones
  for update to authenticated
  using ((select privado.es_admin())
    or exists (select 1 from public.eventos e where e.id = evento_id and privado.gestiona(e.espacio_id)))
  with check ((select privado.es_admin())
    or exists (select 1 from public.eventos e where e.id = evento_id and privado.gestiona(e.espacio_id)));
create policy "inscripciones: admin elimina" on public.inscripciones
  for delete to authenticated using ((select privado.es_admin()));

-- Actividad: el admin ve todo; los demás, la de su espacio y la propia.
create policy "actividad: ver" on public.actividad
  for select to authenticated using (
    (select privado.es_admin())
    or actor_id = (select auth.uid())
    or espacio_id = (select privado.mi_espacio())
  );
