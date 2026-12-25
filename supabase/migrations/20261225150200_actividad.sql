-- Bitácora automática: cada cambio en el contenido y en los perfiles deja una fila en actividad.
-- El actor sale de la sesión (auth.uid()), así que no se puede falsificar desde la API.

create function privado.registrar_cambio() returns trigger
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
    when (anterior ->> 'estado') is distinct from (fila ->> 'estado') then 'cambiar_estado'
    else 'editar'
  end;
  -- Las inscripciones heredan el espacio del evento y no guardan datos personales en la bitácora.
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
      'titulo', case when tg_table_name <> 'inscripciones' then coalesce(fila ->> 'titulo', fila ->> 'nombre') end,
      'estado', fila ->> 'estado',
      'estado_anterior', anterior ->> 'estado'
    ))
  );
  return null;
end $$;

create trigger publicaciones_actividad after insert or update or delete on public.publicaciones
  for each row execute function privado.registrar_cambio();
create trigger eventos_actividad after insert or update or delete on public.eventos
  for each row execute function privado.registrar_cambio();
create trigger cursos_actividad after insert or update or delete on public.cursos
  for each row execute function privado.registrar_cambio();
create trigger inscripciones_actividad after insert or update or delete on public.inscripciones
  for each row execute function privado.registrar_cambio();

-- Cambios en las cuentas: alta, edición, rol, activación.
create function privado.registrar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  fila public.perfiles := coalesce(new, old);
  actor uuid := coalesce(auth.uid(), new.creado_por);
  accion text;
  ignorar constant text[] := array['ultima_actividad_en', 'actualizado_en'];
begin
  if tg_op = 'UPDATE' and (to_jsonb(new) - ignorar) = (to_jsonb(old) - ignorar) then
    return null; -- solo cambió la marca de última actividad
  end if;
  accion := case
    when tg_op = 'INSERT' then 'crear'
    when tg_op = 'DELETE' then 'eliminar'
    when new.activo <> old.activo then case when new.activo then 'activar' else 'desactivar' end
    when new.rol <> old.rol or new.espacio_id <> old.espacio_id then 'cambiar_rol'
    else 'editar'
  end;
  insert into public.actividad (actor_id, actor_nombre, espacio_id, accion, entidad, entidad_id, detalle)
  values (
    actor,
    (select p.nombre from public.perfiles p where p.id = actor),
    fila.espacio_id,
    accion,
    'perfiles',
    fila.id::text,
    jsonb_strip_nulls(jsonb_build_object(
      'titulo', fila.nombre,
      'rol', fila.rol,
      'rol_anterior', case when tg_op = 'UPDATE' and new.rol <> old.rol then old.rol end,
      'espacio_anterior', case when tg_op = 'UPDATE' and new.espacio_id <> old.espacio_id then old.espacio_id end
    ))
  );
  return null;
end $$;

create trigger perfiles_actividad after insert or update or delete on public.perfiles
  for each row execute function privado.registrar_perfil();

-- La última actividad de cada persona se guarda en su perfil para listarla rápido.
create function privado.marcar_ultima_actividad() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.actor_id is not null then
    update public.perfiles set ultima_actividad_en = new.creado_en where id = new.actor_id;
  end if;
  return null;
end $$;

create trigger actividad_ultima after insert on public.actividad
  for each row execute function privado.marcar_ultima_actividad();

revoke execute on all functions in schema privado from public, anon;
grant execute on all functions in schema privado to authenticated;
