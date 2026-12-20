# Prompt para v0.dev

Copia todo lo que está debajo de la línea y pégalo en v0. Adjunta también los archivos de `src/data/*.json`, `src/types/index.ts` y `src/lib/data.ts`.

---

Crea el prototipo del nuevo sitio web de la **Asociación de Scouts de El Salvador** con Next.js (App Router), TypeScript y Tailwind. Todo el sitio en **español de El Salvador**. Usa trato de «tú» y un tono cercano, para familias y jóvenes.

**Datos:** usa SOLO los archivos JSON adjuntos, a través de las funciones de `src/lib/data.ts` (por ejemplo `getGrupos()`, `getEventos()`, `getDocumentos()`). No inventes datos. Si un campo es `null`, muestra «Por confirmar» o no lo muestres.

**Marca:** morado scout `#4b12a3` como color principal y blanco como fondo. Usa los colores de las ramas de `ramas.json` y los de las categorías de `categorias-eventos.json`. Tipografías: Montserrat para títulos y Source Sans 3 para texto. Diseña primero para celular: la mayoría de visitantes entra desde el teléfono.

**Páginas:**
1. **Inicio:** foto grande con el mensaje «Vive la aventura» y dos botones, «Únete» y «Busca tu grupo». Debajo: cifras de `estadisticas.json`, tarjetas de las 4 ramas, próximos eventos y últimas noticias.
2. **/unete:** un selector de edad que muestra qué rama corresponde (`getRamaPorEdad`), los pasos para inscribirse y la FAQ con `getFaq("unete")`.
3. **/grupos:** directorio de los 49 grupos con filtro por departamento y buscador. Muestra cada grupo como tarjeta con número, nombre, lugar y horario. Si el horario tiene `confirmado: false`, añade la etiqueta «Horario por confirmar». Incluye un mapa (Leaflet) que agrupe los grupos por el centro de su departamento (`departamentos.json`).
4. **/ramas/[id]:** página de cada rama con su color, edades, marco simbólico, descripción y los eventos de esa rama.
5. **/calendario:** lista por mes con un filtro por categoría; cada evento lleva un punto de color según su categoría.
6. **/adultos/cursos:** ruta de formación como pasos numerados (nivel 1 a 5), los cursos obligatorios destacados y los datos de pago de `organizacion.pagos`.
7. **/documentos:** biblioteca con chips de categoría, un interruptor «Solo vigentes» activado por defecto, buscador y botón «Descargar PDF» (abre `url` en otra pestaña).
8. **/nosotros:** quiénes somos, misión, Promesa y Ley Scout (los 10 artículos como lista numerada), alianzas y programas.
9. **/espacio-seguro:** la política A Salvo del Peligro, los cursos obligatorios para adultos y el contacto para reportar una situación.
10. **/transparencia, /noticias y /contacto.** En contacto, si no hay número de WhatsApp, no muestres el botón.

**Componentes comunes:** encabezado con el menú de `navegacion.json` (menú hamburguesa en celular y el botón «Únete» destacado) y un pie de página con contacto, redes y lema «Siempre listos para servir».

**Accesibilidad:** contraste AA, textos alternativos en las imágenes, botones de 44 px como mínimo y nada de textos en inglés («Leer más», no «Read more»).
