-- Pruebas de la etapa 2: publicaciones programadas, eventos, galería y almacenamiento.
-- Ejecutar con: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(35);

-- ── Datos de prueba (como servidor) ─────────────────────────────────────────────────
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin2@prueba.sv'),
  ('00000000-0000-0000-0000-0000000000c1', 'caminantes2@prueba.sv'),
  ('00000000-0000-0000-0000-0000000000b1', 'rovers2@prueba.sv');
insert into public.perfiles (id, correo, nombre, rol, espacio_id) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin2@prueba.sv', 'Admin Dos', 'admin_nacional', 'nacional'),
  ('00000000-0000-0000-0000-0000000000c1', 'caminantes2@prueba.sv', 'Caminantes Dos', 'coordinador_rama', 'caminantes'),
  ('00000000-0000-0000-0000-0000000000b1', 'rovers2@prueba.sv', 'Rovers Dos', 'coordinador_rama', 'rovers');

insert into public.publicaciones (id, espacio_id, titulo, slug, estado, publicado_en) values
  ('31000000-0000-0000-0000-000000000001', 'rovers', 'Programada futura', 'p-futura', 'publicado', now() + interval '2 days'),
  ('31000000-0000-0000-0000-000000000002', 'rovers', 'Programada pasada', 'p-pasada', 'programado', now() - interval '1 hour'),
  ('31000000-0000-0000-0000-000000000003', 'caminantes', 'Borrador cam', 'p-borrador-cam', 'borrador', null);
insert into public.eventos (id, espacio_id, titulo, inicia_en, termina_en, estado, categoria) values
  ('32000000-0000-0000-0000-000000000001', 'caminantes', 'Evento Caminantes', '2027-03-01', '2027-03-02', 'publicado', 'nacional'),
  ('32000000-0000-0000-0000-000000000002', 'rovers', 'Evento Rovers', '2027-03-05', '2027-03-06', 'publicado', 'nacional');
insert into public.albumes (id, espacio_id, titulo, fecha) values
  ('33000000-0000-0000-0000-000000000001', 'caminantes', 'Álbum Caminantes', '2027-03-01'),
  ('33000000-0000-0000-0000-000000000002', 'rovers', 'Álbum Rovers', '2027-03-05');
insert into public.fotos (id, espacio_id, album_id, texto_alternativo, ancho, alto, bytes, estado, menores_identificables,
  consentimiento_confirmado, politica_revisada, revisada_en) values
  ('34000000-0000-0000-0000-000000000001', 'caminantes', '33000000-0000-0000-0000-000000000001', 'Fogata', 100, 80, 1000, 'pendiente', true, false, false, null),
  ('34000000-0000-0000-0000-000000000002', 'rovers', '33000000-0000-0000-0000-000000000002', 'Montaña', 100, 80, 1000, 'aprobada', false, false, true, now()),
  ('34000000-0000-0000-0000-000000000003', 'rovers', '33000000-0000-0000-0000-000000000002', 'Pendiente rovers', 100, 80, 1000, 'pendiente', false, false, false, null);

-- Reglas que valen para todos
select is((select estado::text from public.publicaciones where id = '31000000-0000-0000-0000-000000000001'),
  'programado', 'publicar con fecha futura la deja programada');
select is((select categoria from public.eventos where id = '32000000-0000-0000-0000-000000000001'),
  'caminantes', 'la categoría del evento de una rama es la rama, aunque se pida otra');
select throws_ok(
  $$update public.fotos set estado = 'aprobada', politica_revisada = true, revisada_en = now()
    where id = '34000000-0000-0000-0000-000000000001'$$,
  '23514', null, 'no se aprueba una foto con menores identificables sin autorización confirmada');
select throws_ok(
  $$update public.fotos set estado = 'aprobada', menores_identificables = false where id = '34000000-0000-0000-0000-000000000003'$$,
  '23514', null, 'no se aprueba una foto sin la revisión de la política');
select is((select espacio_id from public.fotos where id = '34000000-0000-0000-0000-000000000001'), 'caminantes',
  'la foto hereda el espacio de su álbum');

-- ── Visitante anónimo ───────────────────────────────────────────────────────────────
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select results_eq($$select slug from public.publicaciones where slug like 'p-%' order by slug$$,
  $$values ('p-pasada')$$, 'el visitante ve la programada cuya hora llegó, no la futura ni los borradores');
select results_eq($$select texto_alternativo from public.fotos where album_id is not null and texto_alternativo in ('Fogata', 'Montaña', 'Pendiente rovers')$$,
  $$values ('Montaña')$$, 'el visitante solo ve fotos aprobadas');
select results_eq($$select titulo from public.albumes where titulo like 'Álbum %'$$,
  $$values ('Álbum Rovers')$$, 'un álbum solo es público si tiene una foto aprobada');
select throws_ok($$select autor_id from public.publicaciones limit 1$$, '42501', null,
  'el visitante no puede leer quién escribió cada publicación');
select throws_ok($$select menores_identificables from public.fotos limit 1$$, '42501', null,
  'el visitante no puede leer los datos de privacidad de las fotos');
select throws_ok($$select subida_por from public.fotos limit 1$$, '42501', null, 'el visitante no ve quién subió las fotos');
select ok(exists(select 1 from public.espacios where id = 'rovers'), 'los nombres de las ramas son públicos');
select throws_ok($$select public.cancelar_evento('32000000-0000-0000-0000-000000000001', 'Lluvia')$$, '42501', null,
  'un visitante no puede cancelar eventos');
select throws_ok($$insert into public.fotos (espacio_id, texto_alternativo, ancho, alto, bytes) values ('rovers', 'x x x', 1, 1, 1)$$,
  '42501', null, 'un visitante no puede subir fotos');

-- ── Coordinador de Caminantes ───────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}';

select lives_ok($$select public.cancelar_evento('32000000-0000-0000-0000-000000000001', 'Alerta por lluvias')$$,
  'Caminantes puede cancelar su propio evento publicado');
select throws_ok($$select public.cancelar_evento('32000000-0000-0000-0000-000000000002', 'Por si acaso')$$, '42501', null,
  'Caminantes NO puede cancelar un evento de Rovers');
select is_empty($$update public.eventos set titulo = 'Cambiado' where id = '32000000-0000-0000-0000-000000000001' returning id$$,
  'Caminantes no puede cambiar fechas ni datos de un evento ya publicado');
select is_empty($$update public.fotos set texto_alternativo = 'cambiada' where id = '34000000-0000-0000-0000-000000000002' returning id$$,
  'Caminantes no puede tocar fotos de Rovers');
select is_empty($$delete from public.fotos where id = '34000000-0000-0000-0000-000000000003' returning id$$,
  'Caminantes no puede borrar fotos de Rovers');
select is_empty($$select 1 from public.fotos where id = '34000000-0000-0000-0000-000000000003'$$,
  'Caminantes no ve las fotos pendientes de Rovers');
select throws_ok(
  $$insert into public.fotos (espacio_id, album_id, texto_alternativo, ancho, alto, bytes)
    values ('caminantes', '33000000-0000-0000-0000-000000000002', 'colada', 10, 10, 10)$$,
  '42501', null, 'Caminantes no puede colar fotos en un álbum de Rovers (la foto toma el espacio del álbum)');
select lives_ok(
  $$insert into public.fotos (id, espacio_id, album_id, texto_alternativo, ancho, alto, bytes, estado, politica_revisada, revisada_en)
    values ('34000000-0000-0000-0000-000000000010', 'caminantes', '33000000-0000-0000-0000-000000000001', 'Subida', 10, 10, 10, 'aprobada', true, now())$$,
  'Caminantes puede subir fotos a su álbum…');
select is((select estado::text || '/' || politica_revisada::text from public.fotos where id = '34000000-0000-0000-0000-000000000010'),
  'pendiente/false', '…pero quedan pendientes y sin revisión, aunque pida aprobarlas');
select is_empty($$update public.fotos set estado = 'aprobada' where id = '34000000-0000-0000-0000-000000000010' and estado = 'aprobada' returning id$$,
  'Caminantes no puede aprobar fotos');
select throws_ok(
  $$insert into public.albumes (espacio_id, titulo, fecha, evento_id)
    values ('caminantes', 'Álbum tramposo', '2027-03-01', '32000000-0000-0000-0000-000000000002')$$,
  '42501', null, 'Caminantes no puede asociar su álbum a un evento de Rovers');
select throws_ok($$update public.publicaciones set estado = 'programado', publicado_en = now() where id = '31000000-0000-0000-0000-000000000003'$$,
  '42501', null, 'Caminantes no puede programar ni publicar su borrador');

-- Almacenamiento: cada espacio solo sube en su carpeta del depósito privado; nadie escribe en el público.
select lives_ok($$insert into storage.objects (bucket_id, name) values ('galeria-privada', 'caminantes/prueba/mini.webp')$$,
  'Caminantes puede subir archivos a su carpeta privada');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('galeria-privada', 'rovers/prueba/mini.webp')$$,
  '42501', null, 'Caminantes no puede subir archivos a la carpeta de Rovers');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('galeria', 'prueba/grande.webp')$$,
  '42501', null, 'nadie publica archivos directamente en el depósito público');

-- ── Administrador nacional ──────────────────────────────────────────────────────────
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select lives_ok(
  $$update public.fotos set estado = 'aprobada', politica_revisada = true, menores_identificables = true, consentimiento_confirmado = true
    where id = '34000000-0000-0000-0000-000000000001'$$,
  'el admin aprueba una foto con la revisión completa');
select is((select revisada_por from public.fotos where id = '34000000-0000-0000-0000-000000000001'),
  '00000000-0000-0000-0000-0000000000a1'::uuid, 'queda registrado quién la revisó');
select lives_ok($$update public.eventos set titulo = 'Evento Rovers (nueva fecha)', inicia_en = '2027-03-12', termina_en = '2027-03-13'
  where id = '32000000-0000-0000-0000-000000000002'$$, 'el admin cambia fechas de un evento publicado');
select ok(exists(select 1 from public.actividad where accion = 'cancelar' and entidad_id = '32000000-0000-0000-0000-000000000001'),
  'la cancelación queda en la bitácora');
select ok(exists(select 1 from public.actividad where entidad = 'fotos' and accion = 'cambiar_estado'
  and entidad_id = '34000000-0000-0000-0000-000000000001'), 'la aprobación de una foto queda en la bitácora');
select results_eq($$update public.fotos set espacio_id = 'rovers' where id = '34000000-0000-0000-0000-000000000001' returning espacio_id$$,
  $$values ('caminantes')$$, 'una foto no se puede pasar a otro espacio (sigue el de su álbum)');

select * from finish();
rollback;
