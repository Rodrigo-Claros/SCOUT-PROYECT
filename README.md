# Prototipo web — Scouts de El Salvador

Estructura de datos y arquitectura del sistema para construir en Vercel un prototipo del nuevo sitio de la Asociación de Scouts de El Salvador (ASES).

Todos los datos son **reales**. Salen del sitio actual (scouts.org.sv), del Calendario anual 2025 y de las Memorias de labores 2021-2022 y 2025. Lo que falta o hay que confirmar está marcado con `null`, `confirmado: false` o un campo `nota`.

---

## 1. Arquitectura del sistema

```mermaid
flowchart LR
  subgraph Usuarios
    F[Familias] --- J[Niños y jóvenes] --- D[Dirigentes] --- A[Aliados y donantes]
  end
  Usuarios --> WEB

  subgraph Vercel
    WEB[Next.js App Router<br/>páginas y componentes] --> LIB[src/lib/data.ts<br/>capa de acceso a datos]
  end

  LIB -->|Fase 1: prototipo| JSON[(src/data/*.json)]
  LIB -.->|Fase 2: piloto| CMS[(WordPress actual vía REST<br/>o Supabase)]
  WEB -.->|Fase 3| EXT[Formularios · pagos en línea ·<br/>SIScout · WhatsApp · Analytics]
  JSON --> PDF[PDF en scouts.org.sv/scouts_up]
```

**Idea clave:** los componentes **nunca leen los JSON directamente**. Siempre usan las funciones de `src/lib/data.ts` (`getGrupos()`, `getEventos()`…). Así, cuando el prototipo se apruebe, solo se cambia el interior de esas funciones para leer de un CMS real, y las páginas no se tocan.

| Fase | Fuente de datos | Quién edita | Para qué |
|---|---|---|---|
| 1. Prototipo | JSON en el repositorio | Desarrollador | Presentación y validación |
| 2. Piloto | WordPress actual como CMS *headless* (API REST), o Supabase | Oficina y voluntarios | Contenido vivo sin programar |
| 3. Producción | Igual + integraciones | Equipo editorial | Inscripción y pago en línea, enlace a SIScout, métricas |

## 2. Modelo de datos (entidades y relaciones)

```mermaid
erDiagram
  PROVINCIA ||--o{ DISTRITO : contiene
  DISTRITO ||--o{ GRUPO : agrupa
  DEPARTAMENTO ||--o{ GRUPO : ubica
  GRUPO }o--o{ RAMA : ofrece
  CATEGORIA_EVENTO ||--o{ EVENTO : clasifica
  RAMA ||--o| CATEGORIA_EVENTO : "es también"
  CATEGORIA_DOCUMENTO ||--o{ DOCUMENTO : clasifica
  DOCUMENTO }o--o| DOCUMENTO : "misma serie (versiones)"
  CURSO }o--o{ CURSO : requisito
  ORGANIZACION ||--|| CONTACTO : tiene
```

| Archivo | Tipo (`src/types`) | Registros | Contenido | Fuente |
|---|---|---|---|---|
| `organizacion.json` | `Organizacion` | 1 | Contacto, correos, redes, cuenta bancaria, misión, visión, Promesa, Ley Scout (10), alianzas, SIScout | Sitio actual |
| `ramas.json` | `Rama` | 4 | Manada, Unidad Scout, Caminantes, Rovers: edades, color, marco simbólico, descripción | Sitio actual |
| `estructura.json` | `Estructura` | 5 provincias, 13 distritos | Provincias, distritos y comisionado de cada distrito | Memoria 2025 |
| `departamentos.json` | `Departamento` | 14 | Departamentos con centro aproximado para el mapa | Geografía |
| `grupos.json` | `Grupo` | **49** | Número, nombre, distrito, departamento, lugar de reunión y horario | Memoria 2025 + horarios de la Memoria 2021-22 |
| `eventos.json` | `Evento` | **45** | 40 eventos nacionales con fecha + 5 internacionales | Calendario 2025 + Memoria 2025 |
| `categorias-eventos.json` | `CategoriaEvento` | 10 | Categorías con los colores del calendario oficial | Calendario 2025 |
| `cursos.json` | `Curso` | 8 | Ruta de formación de adultos (MEAM), requisitos y participantes 2025 | Sitio + Memoria 2025 |
| `documentos.json` | `Documento` | **103** | Todos los PDF del sitio, sin duplicados, clasificados; 19 marcados como vigentes | API de WordPress |
| `categorias-documentos.json` | `CategoriaDocumento` | 13 | Categorías de la biblioteca y su público | — |
| `noticias.json` | `Noticia` | 51 | Entradas del sitio actual: noticia, documento o convocatoria | API de WordPress |
| `programas.json` | `Programa` | 5 | Earth Tribe, Scouts del Mundo, Mensajeros de la Paz… | Sitio + Memoria 2025 |
| `faq.json` | `Pregunta` | 8 | Preguntas frecuentes para la página «Únete» | Redactadas con datos del sitio |
| `estadisticas.json` | `Estadisticas` | 1 | Cifras para la portada (49 grupos, 338 adultos en cursos…) | Memoria 2025 |
| `navegacion.json` | `Navegacion` | — | Menú principal y botones de llamada a la acción | Propuesta |
| `uniforme.json` | `Uniforme` | 4 ramas + dirigencia | Insignias de compromiso, progresión y distintivos de cada rama | Manual del Uniforme 2022 |
| `insignias.json` | `InsigniaId` | 43 | Archivo y tamaño de cada insignia en `public/insignias/` | Manual del Uniforme 2022 |
| `certificados.json` | `Certificado` | 3 | Certificados en línea para campamentos nacionales | Diseño del portal |
| `apartados.json` | `Apartado` | 1 | Apartados nacionales (Red Nacional de Jóvenes): textos, colores propios, enlaces, fotos | Instagram @rndj.sv + Memoria 2020–2021 |
| `fotos.json` | `Foto` | 13 | Espacios para fotografías (hoy vacíos: se ve un marcador lavanda) | Pendiente |

### Cómo agregar una foto

1. Copia el archivo en `public/fotos/` (JPG o WebP, unos 1600 px de ancho).
2. En `src/data/fotos.json`, cambia `"src": null` por `"src": "/fotos/archivo.jpg"` y describe la imagen en `alt`.

### Apartados nacionales (Red Nacional de Jóvenes y futuros)

Cada apartado vive en `src/data/apartados.json` y se publica en `/apartados/<id>` con sus propios colores (`tema`); el encabezado y el pie conservan el morado institucional. Para agregar otro apartado, copia el bloque de la RNDJ y cambia sus datos: la portada lo muestra solo en «Apartados nacionales». `node scripts/validar-datos.mjs` revisa que sus colores cumplan el contraste AA.

- **Logo:** copia el archivo oficial en `public/apartados/` (por ejemplo `logo-rndj.png`) y escribe `"src": "/apartados/logo-rndj.png"` en `logo`. Mientras sea `null` se ve el espacio «Logo RNDJ».
- **Fotos:** igual que las demás, en `fotos` dentro del mismo apartado.

## 3. Estructura de carpetas (Next.js en Vercel)

```
scouts-prototipo/
├─ src/
│  ├─ app/                         ← páginas (las creas tú o v0)
│  │  ├─ page.tsx                  Inicio
│  │  ├─ unete/page.tsx            Únete + FAQ + buscador por edad
│  │  ├─ grupos/page.tsx           Directorio con mapa y filtros
│  │  ├─ grupos/[numero]/page.tsx  Ficha de un grupo
│  │  ├─ ramas/[id]/page.tsx       Manada, Unidad Scout, Caminantes, Rovers (con la camisa interactiva)
│  │  ├─ ramas/dirigencia/page.tsx Dirigencia: uniforme e insignias de adultos
│  │  ├─ apartados/[id]/page.tsx   Apartados nacionales (Red Nacional de Jóvenes)
│  │  ├─ buscar/page.tsx           Búsqueda en todo el sitio
│  │  ├─ calendario/page.tsx       Calendario con colores por categoría
│  │  ├─ adultos/cursos/page.tsx   Ruta de formación (MEAM)
│  │  ├─ documentos/page.tsx       Biblioteca con filtros y buscador
│  │  ├─ nosotros/page.tsx         Misión, visión, Ley y Promesa
│  │  ├─ espacio-seguro/page.tsx   A Salvo del Peligro
│  │  ├─ transparencia/page.tsx    Memorias y estados financieros
│  │  ├─ noticias/page.tsx
│  │  ├─ contacto/page.tsx
│  │  └─ admin/                    Panel administrativo (ver sección 7)
│  ├─ proxy.ts                     protege /admin y renueva la sesión
│  ├─ lib/admin/, lib/supabase/    permisos, validación, sesión y clientes de Supabase
│  ├─ components/                  Header, Footer, TarjetaGrupo, MapaGrupos, …
│  ├─ data/        ✅ incluido     20 archivos JSON
│  ├─ lib/data.ts  ✅ incluido     funciones de consulta
│  └─ types/       ✅ incluido     tipos TypeScript
├─ supabase/                       migraciones SQL, pruebas pgTAP, plantilla de correo
├─ tests/                          pruebas unitarias y de integración
├─ scripts/validar-datos.mjs ✅    revisa ids y referencias
├─ scripts/crear-admin.mjs         crea el primer administrador nacional
├─ docs/PROMPT-V0.md         ✅    prompt listo para v0.dev
└─ tsconfig.json             ✅    alias @/ → src/
```

## 4. Qué página usa qué datos

| Ruta | Funciones de `lib/data.ts` |
|---|---|
| `/` | `getMenuRamas()`, `getEventos()`, `getCertificados()`, `getCursos()`, `getNoticias()`, `getDocumentos()`, `getFoto(id)` |
| `/unete` | `getRamas()`, `getRamaPorEdad(edad)`, `getFaq("unete")`, `getCategoriasEventos()` |
| `/grupos` | `getGrupos({ departamentoId, texto })`, `getDepartamentos()`, `getEstructura()` |
| `/ramas/[id]` | `getRama(id)`, `getUniforme()`, `getEventos({ categoria: id })` |
| `/ramas/dirigencia` | `getUniforme()`, `getRamas()` |
| `/buscar` | `getIndiceBusqueda()` |
| `/apartados/[id]` | `getApartado(id)` |
| `/calendario` | `getEventos({ anio })`, `getCategoriasEventos()` |
| `/adultos/cursos` | `getCursos()`, `getOrganizacion().pagos`, `getFaq("adultos")` |
| `/documentos` | `getDocumentos({ categoria, soloVigentes, texto })`, `getCategoriasDocumentos()` |
| `/transparencia` | `getDocumentos({ categoria: "transparencia" })` |
| `/nosotros` | `getOrganizacion()`, `getEstructura()`, `getProgramas()` |
| `/contacto` | `getOrganizacion().contacto`, `getOrganizacion().redes` |

## 5. Cómo usarlo en Vercel

**Opción A — con v0 (más rápido para una presentación):**
1. Abre v0.dev y pega el contenido de `docs/PROMPT-V0.md`.
2. Adjunta los archivos de `src/data/` y `src/types/index.ts`, o pégalos cuando v0 los pida.
3. Pulsa **Deploy**: v0 publica directamente en Vercel.

**Opción B — proyecto Next.js propio:**

```bash
npx create-next-app@latest scouts-sv --typescript --tailwind --app --src-dir --import-alias "@/*"
```

Después copia `src/data`, `src/lib`, `src/types` y `scripts` dentro del proyecto. Sube el proyecto a GitHub e impórtalo en vercel.com/new.

Para revisar los datos después de editarlos:

```bash
node scripts/validar-datos.mjs
```

## 6. Datos pendientes (para pedir a la oficina)

- **Red Nacional de Jóvenes:** logo oficial, misión, objetivos, forma de participar, valores oficiales de los colores y fotos.
- **Fotografías** reales para los 13 espacios de `fotos.json`.
- **Formularios de inscripción** de los cursos Introductorio y Básico: los enlaces publicados ya no existen (404). Faltan también fechas y estado de todos los cursos.
- **Edades oficiales** de Manada, Caminantes y Rovers (el sitio se contradice).
- **Grupos:** falta el nombre de los grupos 15, 32, 38 y 53, y el lugar de reunión de los grupos 22, 32, 49, 64, 110 y 130. Faltan también las coordenadas, las ramas de cada grupo y un contacto. Los horarios vienen de 2022 (`confirmado: false`).
- **Calendario 2026–2027:** solo está publicado el de 2025; las fechas del World Scout Jamboree 2027 están por confirmar.
- **Visión actual** (la publicada venció en 2023) y costos de inscripción y uniforme.
- **WhatsApp, horario de atención** y correo general de contacto.
- Número de **miembros inscritos** (no aparece en la Memoria 2025).
- Confirmar si siguen vigentes los documentos anteriores a 2022 marcados con `notaVigencia`.

## 7. Panel administrativo

El panel vive en `/admin` dentro del mismo proyecto. Tiene dos partes:
- **Etapa 1:** inicio de sesión, recuperación de contraseña, usuarios, roles y el dashboard.
- **Etapa 2:** publicaciones, calendario y galería (sección 7.1).

El sitio público sigue leyendo los JSON de `src/data/` y les **suma** lo que se publica desde el panel. Si el panel no está configurado o no responde, el sitio se ve igual que antes. Cursos, inscripciones y votaciones vendrán en próximas etapas: sus tablas ya existen y el dashboard las cuenta.

### Seguridad: tres capas

1. **`src/proxy.ts`**: solo corre en `/admin`. Renueva la sesión y manda a iniciar sesión a quien no la tiene.
2. **Servidor (`src/lib/admin/sesion.ts`)**: cada página y cada Server Action llama a `exigirSesion()` o `exigirModulo()`. Una petición armada a mano pasa por la misma comprobación.
3. **Base de datos (RLS)**: las políticas de `supabase/migrations/*_seguridad.sql` deciden qué filas ve o cambia cada persona, aunque alguien llame a la API de Supabase directamente con su sesión.

Otras medidas:
- **Registro público desactivado.** Solo el administrador nacional crea cuentas, y una cuenta sin perfil no tiene acceso.
- **Cookies de sesión** `httpOnly`, y `secure` en producción.
- **Contraseñas** de 10 o más caracteres, con mayúscula, minúscula y número.
- **Mensajes de error que no revelan** si un correo existe.
- **Bitácora automática** (`actividad`) que no se puede escribir desde la API.
- **Siempre queda** al menos un administrador nacional activo.

### Roles

| Rol | Espacio | Puede |
|---|---|---|
| Administrador nacional | Nivel nacional | Todo: usuarios, roles, aprobar y publicar en cualquier rama u organización, cursos, todas las inscripciones y toda la actividad. |
| Coordinador de rama | Manada, Unidad Scout, Caminantes o Rovers | Crear y editar borradores de su rama y enviarlos a revisión; ver las inscripciones de sus eventos. No publica sin aprobación ni toca otras ramas. |
| Organización | Red Nacional de Jóvenes (y las que se agreguen) | Lo mismo que un coordinador, solo en su apartado. |

### Puesta en marcha sin costo (Supabase plan gratuito + Vercel Hobby)

1. **Crea el proyecto** en supabase.com con una cuenta gratuita (puede ser de Outlook). Elige la región más cercana, por ejemplo `East US`.
2. **Aplica las migraciones** en orden. Hay dos formas:
   - **SQL Editor de Supabase:** pega y ejecuta los archivos de `supabase/migrations/`, uno por uno y en el orden de su nombre. El de `estado_programado` va solo, antes del de `contenido`.
   - **CLI:** ejecuta `npx supabase login`, luego `npx supabase link --project-ref TU-PROYECTO` y por último `npx supabase db push`.
3. **Configura Auth** en Supabase → Authentication:
   - **Sign In / Providers → Email:** desactiva «Allow new users to sign up». En la contraseña, pon mínimo 10 y exige minúsculas, mayúsculas y dígitos.
   - **URL Configuration:** en *Site URL* pon la dirección del sitio (p. ej. `https://www.scouts.org.sv`). En *Redirect URLs* agrega `https://www.scouts.org.sv/**`.
   - **Emails → Reset password:** copia el contenido de `supabase/templates/recuperar.html`. El enlace abre `/admin/confirmar` con un botón «Continuar», así los filtros de correo como Outlook no gastan el enlace al revisarlo.
4. **Variables en Vercel** (Project Settings → Environment Variables): las de la tabla de abajo.
5. **Primer administrador:** en tu computadora, crea un `.env.local` con la URL y la clave secreta del proyecto. Luego ejecuta:
   `npm run admin:crear -- tu-correo@outlook.com "Tu Nombre"`.
   El script imprime un enlace de un solo uso para elegir la contraseña. Después borra la clave secreta de tu `.env.local` si no la necesitas.
6. Las demás cuentas se crean desde **/admin/usuarios**.

| Variable | Dónde se usa | ¿Secreta? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | navegador y servidor | No |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `…_ANON_KEY`) | navegador y servidor | No (RLS la limita) |
| `SUPABASE_SECRET_KEY` (o `SUPABASE_SERVICE_ROLE_KEY`) | solo servidor: crear cuentas, enlaces y bloqueos | **Sí.** Nunca con prefijo `NEXT_PUBLIC_` |
| `SITIO_URL` | solo servidor: arma los enlaces de acceso | No (recomendada en producción) |

`.env.example` tiene la plantilla sin valores. Los archivos `.env*` reales están en `.gitignore`.

### Correos sin presupuesto

El correo de Supabase gratuito tiene un límite muy bajo y está pensado para pruebas. Hay dos caminos:
- **Sin correo:** en la ficha de cada cuenta, «Generar enlace para compartir» crea un enlace de un solo uso que vence en una hora. El administrador lo envía por WhatsApp o desde su Outlook. Funciona desde el primer día.
- **Con correo automático:** conecta un SMTP gratuito en Supabase → Authentication → SMTP, por ejemplo Brevo (300 correos al día en su plan gratuito), con un remitente verificado como el correo de Outlook de la oficina. No recomendamos el SMTP directo de Outlook.com: Microsoft restringe el envío con contraseña en cuentas personales.

**Plan gratuito:** Supabase pausa los proyectos gratuitos que pasan una semana sin actividad. Si eso pasa, el panel deja de responder, pero el sitio público sigue igual. Se reactiva desde el panel de Supabase con un clic.

### Desarrollo local

Requiere Docker Desktop.

```bash
npx supabase start            # Postgres, Auth y API locales; Studio en :54323, correos de prueba (Mailpit) en :54324
npx supabase status -o env    # claves locales para .env.local (ver .env.example)
npm run admin:crear -- admin@prueba.local "Admin Local"
npm run dev                   # http://localhost:3000/admin
```

### Migraciones y pruebas

- **Migraciones versionadas** en `supabase/migrations/`. No edites una migración ya aplicada: crea otra con `npx supabase migration new nombre`. Después ejecuta `npm run db:tipos` para regenerar `src/types/supabase.ts`.
- `npm test`: pruebas unitarias de permisos, validación, destino seguro tras el login y bitácora.
- `npm run test:db`: 77 pruebas pgTAP de RLS y Storage. Cada perfil intenta leer y modificar lo ajeno, publicar sin aprobación o aprobar fotos sin la revisión de privacidad.
- `npm run test:integracion`: pruebas contra la API real de Supabase local, con sesiones de cada rol y peticiones hechas a mano. Se niega a correr contra un servidor que no sea local.

### Decisiones para las próximas etapas

- **Votaciones de campamentos:** quien vota no tendrá cuenta. Se registrará un voto por dispositivo con un identificador aleatorio en una cookie, más límites por red. No es infalible, y se dirá así en la página de votación.
- **Cursos e inscripciones:** se migran con el mismo patrón que la etapa 2: datos del panel sumados a los JSON y caché con etiqueta.

### 7.1 Publicaciones, calendario y galería (etapa 2)

**Flujo de aprobación.** Los coordinadores y las organizaciones crean contenido de su espacio y lo envían a revisión. Solo el administrador nacional aprueba, rechaza (con un motivo que ve quien lo envió), archiva o programa.

Estados de una publicación: Borrador, Pendiente de aprobación, Programada, Publicada, Rechazada y Archivada.
- Una publicación aprobada con fecha futura queda **Programada** y aparece sola cuando llega su hora. Las fechas se ingresan en hora de El Salvador (UTC−6).
- Lo publicado ya no lo edita el coordinador: debe pedírselo al nivel nacional.
- El coordinador **sí puede cancelar** su evento publicado. Sigue visible como «Cancelado», con el motivo, y sin botón de inscripción.

**Dónde aparece lo publicado:**
- `/noticias` y su página `/noticias/[slug]`, más la portada y la página de la rama u organización.
- Los eventos van en `/calendario` (vista de lista y de mes), la portada y la página de su rama.
- Las fotos van en `/galeria`, la portada y la página de su rama. A `/galeria` se llega desde el pie de página, `/noticias`, la portada y cada rama; no se agregó al menú superior.

**Texto enriquecido.** Es un Markdown reducido: títulos, negritas, cursivas, listas, citas y enlaces. Se convierte en elementos de React, nunca en HTML crudo. Solo se aceptan enlaces `https:`, `http:`, `mailto:` o internos (`/…`), así que un `javascript:` queda como texto.

**Privacidad de las fotografías (menores de edad).** Ninguna foto se publica automáticamente.
1. Al subirla, quien sube indica si aparecen menores identificables. Antes de guardarla, el servidor la **vuelve a codificar** en WebP de dos tamaños (1600 y 480 px) y **le quita los metadatos**: EXIF, GPS y modelo del teléfono.
2. Queda **pendiente** en un depósito **privado** (`galeria-privada`). Solo la ve su espacio y el nivel nacional, con enlaces firmados que vencen en 10 minutos.
3. El administrador la revisa con la lista de control de la política de protección. La base de datos **rechaza la aprobación** si falta la revisión, o si hay menores identificables sin autorización de las familias confirmada.
4. Al aprobarla, el archivo pasa al depósito **público** (`galeria`). Si se retira o se rechaza, sale del depósito público **antes** de cambiar la base. Nadie puede escribir directamente en el depósito público.

Los visitantes no pueden leer quién subió una foto ni sus datos de privacidad: los permisos se dan columna por columna.

**Caché.** Las páginas públicas son estáticas y se renuevan cada 5 minutos (perfil `contenido` en `next.config.ts`).
- Cada acción del panel invalida al momento la etiqueta que corresponde con `updateTag`: `publicaciones`, `eventos` o `galeria`.
- Las páginas con parámetro (`/noticias/[slug]`, `/ramas/[id]`, `/apartados/[id]`, `/galeria/[id]`) usan `ensureStatic = "navigation"`. Así, la primera visita después de un cambio espera la versión nueva en vez de recibir una provisional.

**Almacenamiento sin costo.**
- El plan gratuito de Supabase incluye 1 GB de Storage. Cada foto ocupa unos 300 a 500 KB en sus dos tamaños, lo que da para 2000 fotos o más.
- Las imágenes no pasan por el optimizador de Vercel, que tiene cuota en el plan Hobby: ya se guardan optimizadas y se sirven con `srcset`.
- Desde el teléfono, el navegador reduce cada foto a 2400 px antes de subirla, para cuidar los datos móviles.
- Los depósitos se crean con la migración `*_contenido.sql`, con un límite de 5 MB por archivo y solo WebP.
