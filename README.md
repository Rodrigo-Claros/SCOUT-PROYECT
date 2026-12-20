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
| `fotos.json` | `Foto` | 13 | Espacios para fotografías (hoy vacíos: se ve un marcador lavanda) | Pendiente |

### Cómo agregar una foto

1. Copia el archivo en `public/fotos/` (JPG o WebP, unos 1600 px de ancho).
2. En `src/data/fotos.json`, cambia `"src": null` por `"src": "/fotos/archivo.jpg"` y describe la imagen en `alt`.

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
│  │  ├─ buscar/page.tsx           Búsqueda en todo el sitio
│  │  ├─ calendario/page.tsx       Calendario con colores por categoría
│  │  ├─ adultos/cursos/page.tsx   Ruta de formación (MEAM)
│  │  ├─ documentos/page.tsx       Biblioteca con filtros y buscador
│  │  ├─ nosotros/page.tsx         Misión, visión, Ley y Promesa
│  │  ├─ espacio-seguro/page.tsx   A Salvo del Peligro
│  │  ├─ transparencia/page.tsx    Memorias y estados financieros
│  │  ├─ noticias/page.tsx
│  │  └─ contacto/page.tsx
│  ├─ components/                  Header, Footer, TarjetaGrupo, MapaGrupos, …
│  ├─ data/        ✅ incluido     19 archivos JSON
│  ├─ lib/data.ts  ✅ incluido     funciones de consulta
│  └─ types/       ✅ incluido     tipos TypeScript
├─ scripts/validar-datos.mjs ✅    revisa ids y referencias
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

- **Fotografías** reales para los 13 espacios de `fotos.json`.
- **Formularios de inscripción** de los cursos Introductorio y Básico: los enlaces publicados ya no existen (404). Faltan también fechas y estado de todos los cursos.
- **Edades oficiales** de Manada, Caminantes y Rovers (el sitio se contradice).
- **Grupos:** falta el nombre de los grupos 15, 32, 38 y 53, y el lugar de reunión de los grupos 22, 32, 49, 64, 110 y 130. Faltan también las coordenadas, las ramas de cada grupo y un contacto. Los horarios vienen de 2022 (`confirmado: false`).
- **Calendario 2026–2027:** solo está publicado el de 2025; las fechas del World Scout Jamboree 2027 están por confirmar.
- **Visión actual** (la publicada venció en 2023) y costos de inscripción y uniforme.
- **WhatsApp, horario de atención** y correo general de contacto.
- Número de **miembros inscritos** (no aparece en la Memoria 2025).
- Confirmar si siguen vigentes los documentos anteriores a 2022 marcados con `notaVigencia`.
