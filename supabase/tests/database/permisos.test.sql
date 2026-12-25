-- Pruebas de permisos (RLS). Ejecutar con: npx supabase test db
-- Cada bloque actúa como una persona distinta, igual que una petición a la API con su sesión.
begin;
create extension if not exists pgtap with schema extensions;
select plan(42);

-- ── Datos de prueba (como servidor) ─────────────────────────────────────────────────
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@prueba.sv'),
  ('00000000-0000-0000-0000-00000000000c', 'caminantes@prueba.sv'),
  ('00000000-0000-0000-0000-00000000000b', 'rovers@prueba.sv'),
  ('00000000-0000-0000-0000-00000000000d', 'rndj@prueba.sv'),
  ('00000000-0000-0000-0000-00000000000e', 'inactivo@prueba.sv');

insert into public.perfiles (id, correo, nombre, rol, espacio_id, activo) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@prueba.sv', 'Admin Nacional', 'admin_nacional', 'nacional', true),
  ('00000000-0000-0000-0000-00000000000c', 'caminantes@prueba.sv', 'Coord Caminantes', 'coordinador_rama', 'caminantes', true),
  ('00000000-0000-0000-0000-00000000000b', 'rovers@prueba.sv', 'Coord Rovers', 'coordinador_rama', 'rovers', true),
  ('00000000-0000-0000-0000-00000000000d', 'rndj@prueba.sv', 'Equipo RNDJ', 'organizacion', 'red-nacional-de-jovenes', true),
  ('00000000-0000-0000-0000-00000000000e', 'inactivo@prueba.sv', 'Cuenta Inactiva', 'coordinador_rama', 'caminantes', false);

-- La prueba no depende de lo que ya haya en la base: dentro de esta transacción (que se revierte),
-- el admin de prueba queda como único administrador nacional activo.
update public.perfiles set activo = false
  where rol = 'admin_nacional' and id <> '00000000-0000-0000-0000-00000000000a';

insert into public.publicaciones (id, espacio_id, titulo, slug, estado) values
  ('10000000-0000-0000-0000-000000000001', 'rovers', 'Borrador de Rovers', 'borrador-rovers', 'borrador'),
  ('10000000-0000-0000-0000-000000000002', 'caminantes', 'Borrador de Caminantes', 'borrador-caminantes', 'borrador'),
  ('10000000-0000-0000-0000-000000000003', 'rovers', 'Noticia publicada de Rovers', 'publicada-rovers', 'publicado');

insert into public.eventos (id, espacio_id, titulo, inicia_en, termina_en, estado) values
  ('20000000-0000-0000-0000-000000000001', 'rovers', 'Campamento Rovers', '2027-02-01', '2027-02-03', 'publicado');
insert into public.inscripciones (evento_id, nombre, consentimiento) values
  ('20000000-0000-0000-0000-000000000001', 'Persona Inscrita', true);

-- Reglas de integridad del perfil
select throws_ok(
  $$insert into public.perfiles (id, correo, nombre, rol, espacio_id)
    values ('00000000-0000-0000-0000-00000000000e', 'x@prueba.sv', 'Rol cruzado', 'coordinador_rama', 'red-nacional-de-jovenes')$$,
  '23514', null, 'un coordinador de rama no puede quedar asignado a una organización');

-- ── Coordinador de Caminantes ───────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}';

select results_eq(
  $$select slug from public.publicaciones
    where slug in ('borrador-rovers', 'borrador-caminantes', 'publicada-rovers') order by slug$$,
  $$values ('borrador-caminantes'), ('publicada-rovers')$$,
  'Caminantes ve sus borradores y lo publicado, pero no los borradores de Rovers');

update public.publicaciones set titulo = 'Modificado por Caminantes'
  where id = '10000000-0000-0000-0000-000000000001';
update public.publicaciones set titulo = 'Modificado por Caminantes'
  where id = '10000000-0000-0000-0000-000000000003';
delete from public.publicaciones where id = '10000000-0000-0000-0000-000000000001';

select throws_ok(
  $$insert into public.publicaciones (espacio_id, titulo, slug) values ('rovers', 'Intruso', 'intruso')$$,
  '42501', null, 'Caminantes no puede crear publicaciones en Rovers');
select throws_ok(
  $$insert into public.publicaciones (espacio_id, titulo, slug, estado) values ('caminantes', 'Directo', 'directo', 'publicado')$$,
  '42501', null, 'Caminantes no puede publicar sin aprobación');
select throws_ok(
  $$update public.publicaciones set estado = 'publicado' where id = '10000000-0000-0000-0000-000000000002'$$,
  '42501', null, 'Caminantes no puede aprobar su propio borrador');
select throws_ok(
  $$update public.publicaciones set espacio_id = 'rovers' where id = '10000000-0000-0000-0000-000000000002'$$,
  '42501', null, 'Caminantes no puede mover su publicación a Rovers');

insert into public.publicaciones (espacio_id, titulo, slug, estado, autor_id, revisado_por)
  values ('caminantes', 'Propuesta de Caminantes', 'propuesta-caminantes', 'en_revision',
          '00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000a');
select results_eq(
  $$select autor_id, revisado_por from public.publicaciones where slug = 'propuesta-caminantes'$$,
  $$values ('00000000-0000-0000-0000-00000000000c'::uuid, null::uuid)$$,
  'el autor queda fijado a quien crea y no puede marcarse como revisada');

select lives_ok(
  $$update public.publicaciones set titulo = 'Borrador editado' where id = '10000000-0000-0000-0000-000000000002'$$,
  'Caminantes edita su propio borrador');

select results_eq(
  $$select count(*)::int from public.perfiles$$, $$values (1)$$,
  'Caminantes solo ve su propio perfil');
update public.perfiles set rol = 'admin_nacional', espacio_id = 'nacional'
  where id = '00000000-0000-0000-0000-00000000000c';
update public.perfiles set activo = false where id = '00000000-0000-0000-0000-00000000000b';
select throws_ok(
  $$insert into public.perfiles (id, correo, nombre, rol, espacio_id)
    values ('00000000-0000-0000-0000-00000000000e', 'otro@prueba.sv', 'Nuevo', 'coordinador_rama', 'caminantes')$$,
  '42501', null, 'Caminantes no puede crear cuentas');
select throws_ok(
  $$insert into public.actividad (accion, entidad) values ('falsa', 'perfiles')$$,
  '42501', null, 'nadie escribe la bitácora desde la API');
select throws_ok(
  $$insert into public.cursos (nombre) values ('Curso no autorizado')$$,
  '42501', null, 'Caminantes no puede crear cursos');
select throws_ok(
  $$insert into public.espacios (id, nombre, tipo) values ('nuevo', 'Nuevo', 'rama')$$,
  '42501', null, 'Caminantes no puede crear espacios');
select results_eq(
  $$select count(*)::int from public.inscripciones$$, $$values (0)$$,
  'Caminantes no ve las inscripciones de eventos de Rovers');
select is_empty(
  $$select 1 from public.actividad where espacio_id = 'rovers'$$,
  'Caminantes no ve la actividad de Rovers');
select isnt_empty(
  $$select 1 from public.actividad where actor_id = '00000000-0000-0000-0000-00000000000c'$$,
  'Caminantes ve su propia actividad');
reset role;

-- Nada de lo anterior cambió datos ajenos
select is((select titulo from public.publicaciones where id = '10000000-0000-0000-0000-000000000001'),
  'Borrador de Rovers', 'el borrador de Rovers sigue intacto');
select is((select titulo from public.publicaciones where id = '10000000-0000-0000-0000-000000000003'),
  'Noticia publicada de Rovers', 'la noticia publicada de Rovers sigue intacta');
select is((select rol::text from public.perfiles where id = '00000000-0000-0000-0000-00000000000c'),
  'coordinador_rama', 'Caminantes no pudo darse rol de administrador');
select ok((select activo from public.perfiles where id = '00000000-0000-0000-0000-00000000000b'),
  'Caminantes no pudo desactivar a Rovers');

-- ── Organización externa (RNDJ) ─────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000d","role":"authenticated"}';
select lives_ok(
  $$insert into public.publicaciones (espacio_id, titulo, slug) values ('red-nacional-de-jovenes', 'Aviso de la Red', 'aviso-red')$$,
  'la RNDJ crea borradores en su apartado');
select throws_ok(
  $$insert into public.publicaciones (espacio_id, titulo, slug) values ('caminantes', 'Aviso ajeno', 'aviso-ajeno')$$,
  '42501', null, 'la RNDJ no puede publicar en una rama');
select throws_ok(
  $$insert into public.eventos (espacio_id, titulo, inicia_en, termina_en) values ('nacional', 'Evento nacional', '2027-01-01', '2027-01-01')$$,
  '42501', null, 'la RNDJ no puede crear eventos nacionales');
reset role;

-- ── Cuenta desactivada ──────────────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000e","role":"authenticated"}';
select is_empty(
  $$select 1 from public.publicaciones where estado <> 'publicado'$$,
  'una cuenta desactivada no ve borradores de su rama');
select throws_ok(
  $$insert into public.publicaciones (espacio_id, titulo, slug) values ('caminantes', 'Desde cuenta inactiva', 'inactiva')$$,
  '42501', null, 'una cuenta desactivada no puede crear contenido');
reset role;

-- ── Visitante anónimo ───────────────────────────────────────────────────────────────
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select is_empty(
  $$select 1 from public.publicaciones where estado <> 'publicado'$$,
  'un visitante solo ve lo publicado');

select throws_ok($$select * from public.perfiles$$, '42501', null, 'un visitante no puede leer perfiles');
select throws_ok($$select * from public.inscripciones$$, '42501', null, 'un visitante no puede leer inscripciones');
select throws_ok($$select * from public.actividad$$, '42501', null, 'un visitante no puede leer la bitácora');
select throws_ok($$select privado.es_admin()$$, '42501', null, 'un visitante no puede usar las funciones internas');
reset role;

-- ── Administrador nacional ──────────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select results_eq(
  $$select count(*)::int from public.publicaciones
    where slug in ('borrador-rovers', 'borrador-caminantes', 'publicada-rovers', 'propuesta-caminantes', 'aviso-red')$$,
  $$values (5)$$,
  'el admin ve todas las publicaciones, de cualquier espacio y estado');
select lives_ok(
  $$update public.publicaciones set estado = 'publicado', revisado_por = '00000000-0000-0000-0000-00000000000a'
    where slug = 'propuesta-caminantes'$$,
  'el admin aprueba una publicación de Caminantes');
select isnt((select publicado_en from public.publicaciones where slug = 'propuesta-caminantes'), null,
  'al aprobar se registra la fecha de publicación');
select lives_ok(
  $$update public.perfiles set cargo = 'Comisionado de rama' where id = '00000000-0000-0000-0000-00000000000c'$$,
  'el admin edita otros perfiles');
select results_eq(
  $$select count(*)::int from public.inscripciones where evento_id = '20000000-0000-0000-0000-000000000001'$$,
  $$values (1)$$, 'el admin ve las inscripciones de cualquier espacio');
select throws_ok(
  $$update public.perfiles set activo = false where id = '00000000-0000-0000-0000-00000000000a'$$,
  '23514', null, 'no se puede desactivar al último administrador nacional');
select throws_ok(
  $$update public.perfiles set correo = 'cambio@prueba.sv' where id = '00000000-0000-0000-0000-00000000000c'$$,
  '42501', null, 'el correo solo cambia desde el servidor, junto con la cuenta');
select lives_ok(
  $$update public.perfiles set activo = false where id = '00000000-0000-0000-0000-00000000000b'$$,
  'el admin desactiva una cuenta');
reset role;

-- ── Bitácora ────────────────────────────────────────────────────────────────────────
select results_eq(
  $$select accion from public.actividad
    where entidad = 'publicaciones' and entidad_id = (select id::text from public.publicaciones where slug = 'propuesta-caminantes')
    order by id$$,
  $$values ('crear'), ('cambiar_estado')$$,
  'la bitácora registra la creación y la aprobación');
select is(
  (select actor_nombre from public.actividad
    where accion = 'desactivar' and entidad = 'perfiles' and entidad_id = '00000000-0000-0000-0000-00000000000b'),
  'Admin Nacional', 'la bitácora registra quién desactivó la cuenta');
select isnt(
  (select ultima_actividad_en from public.perfiles where id = '00000000-0000-0000-0000-00000000000a'), null,
  'la última actividad del admin queda en su perfil');
select is_empty(
  $$select 1 from public.actividad where entidad = 'inscripciones' and detalle ? 'titulo'$$,
  'la bitácora no guarda el nombre de las personas inscritas');

select * from finish();
rollback;
