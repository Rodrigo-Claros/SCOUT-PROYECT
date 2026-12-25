-- Etapa 1 del panel: espacios, perfiles y las tablas que alimentan el dashboard.
-- El sitio público sigue leyendo los JSON de src/data; estas tablas empiezan vacías.

create type public.rol_usuario as enum ('admin_nacional', 'coordinador_rama', 'organizacion');
create type public.tipo_espacio as enum ('nacional', 'rama', 'organizacion');
create type public.estado_contenido as enum ('borrador', 'en_revision', 'publicado', 'rechazado', 'archivado');
create type public.estado_curso as enum ('proximamente', 'abierto', 'en_curso', 'finalizado');
create type public.estado_inscripcion as enum ('recibida', 'aceptada', 'en_espera', 'cancelada');

-- Mantiene actualizado_en en cada cambio.
create function public.tocar_actualizado_en() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.actualizado_en := now();
  return new;
end $$;

-- Espacios: el nivel nacional, cada rama y cada organización (RNDJ y las que se sumen).
create table public.espacios (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nombre text not null check (length(trim(nombre)) between 2 and 120),
  tipo public.tipo_espacio not null,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

-- Los ids de rama coinciden con src/data/ramas.json y el de la RNDJ con src/data/apartados.json.
insert into public.espacios (id, nombre, tipo) values
  ('nacional', 'Nivel nacional', 'nacional'),
  ('manada', 'Manada', 'rama'),
  ('scouts', 'Unidad Scout', 'rama'),
  ('caminantes', 'Caminantes', 'rama'),
  ('rovers', 'Rovers', 'rama'),
  ('red-nacional-de-jovenes', 'Red Nacional de Jóvenes', 'organizacion');

-- Perfil de cada persona con acceso al panel. Sin perfil no hay acceso, aunque exista la cuenta.
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  correo text not null unique check (correo = lower(correo) and correo like '%_@_%'),
  nombre text not null check (length(trim(nombre)) between 2 and 120),
  cargo text check (cargo is null or length(cargo) <= 120),
  rol public.rol_usuario not null,
  espacio_id text not null references public.espacios (id),
  activo boolean not null default true,
  ultima_actividad_en timestamptz,
  creado_por uuid references public.perfiles (id) on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index perfiles_espacio_idx on public.perfiles (espacio_id);
create trigger perfiles_actualizado before update on public.perfiles
  for each row execute function public.tocar_actualizado_en();

-- Publicaciones (noticias, avisos, convocatorias) de cada espacio.
create table public.publicaciones (
  id uuid primary key default gen_random_uuid(),
  espacio_id text not null references public.espacios (id),
  titulo text not null check (length(trim(titulo)) between 3 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  resumen text check (resumen is null or length(resumen) <= 400),
  cuerpo text,
  estado public.estado_contenido not null default 'borrador',
  autor_id uuid references public.perfiles (id) on delete set null,
  revisado_por uuid references public.perfiles (id) on delete set null,
  motivo_rechazo text,
  publicado_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index publicaciones_espacio_estado_idx on public.publicaciones (espacio_id, estado);
create trigger publicaciones_actualizado before update on public.publicaciones
  for each row execute function public.tocar_actualizado_en();

create table public.eventos (
  id uuid primary key default gen_random_uuid(),
  espacio_id text not null references public.espacios (id),
  titulo text not null check (length(trim(titulo)) between 3 and 200),
  descripcion text,
  lugar text,
  inicia_en date not null,
  termina_en date not null,
  estado public.estado_contenido not null default 'borrador',
  inscripcion_url text check (inscripcion_url is null or inscripcion_url ~ '^https://'),
  autor_id uuid references public.perfiles (id) on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  check (termina_en >= inicia_en)
);
create index eventos_espacio_inicio_idx on public.eventos (espacio_id, inicia_en);
create trigger eventos_actualizado before update on public.eventos
  for each row execute function public.tocar_actualizado_en();

-- Cursos y capacitaciones de adultos: los administra el nivel nacional.
create table public.cursos (
  id uuid primary key default gen_random_uuid(),
  espacio_id text not null default 'nacional' references public.espacios (id),
  nombre text not null check (length(trim(nombre)) between 3 and 200),
  descripcion text,
  modalidad text check (modalidad is null or modalidad in ('presencial', 'virtual', 'mixta')),
  estado public.estado_curso not null default 'proximamente',
  inicia_en date,
  termina_en date,
  cupos integer check (cupos is null or cupos > 0),
  inscripcion_url text check (inscripcion_url is null or inscripcion_url ~ '^https://'),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  check (termina_en is null or inicia_en is null or termina_en >= inicia_en)
);
create trigger cursos_actualizado before update on public.cursos
  for each row execute function public.tocar_actualizado_en();

-- Inscripciones a un curso o a un evento (una de las dos).
create table public.inscripciones (
  id uuid primary key default gen_random_uuid(),
  curso_id uuid references public.cursos (id) on delete cascade,
  evento_id uuid references public.eventos (id) on delete cascade,
  nombre text not null check (length(trim(nombre)) between 2 and 120),
  correo text check (correo is null or correo like '%_@_%'),
  telefono text check (telefono is null or telefono ~ '^[0-9 +()-]{8,20}$'),
  grupo text,
  estado public.estado_inscripcion not null default 'recibida',
  consentimiento boolean not null check (consentimiento),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  check (num_nonnulls(curso_id, evento_id) = 1)
);
create index inscripciones_creado_idx on public.inscripciones (creado_en desc);
create trigger inscripciones_actualizado before update on public.inscripciones
  for each row execute function public.tocar_actualizado_en();

-- Registro de actividad: solo se agregan filas (triggers y servidor), nunca se editan.
create table public.actividad (
  id bigint generated always as identity primary key,
  actor_id uuid references public.perfiles (id) on delete set null,
  actor_nombre text,
  espacio_id text references public.espacios (id),
  accion text not null,
  entidad text not null,
  entidad_id text,
  detalle jsonb not null default '{}'::jsonb,
  creado_en timestamptz not null default now()
);
create index actividad_creado_idx on public.actividad (creado_en desc);
create index actividad_actor_idx on public.actividad (actor_id, creado_en desc);
