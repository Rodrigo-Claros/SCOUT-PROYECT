// Matriz de roles y permisos del panel. Sin dependencias: la usan el servidor, la interfaz y las pruebas.
// La base de datos aplica las mismas reglas con RLS (supabase/migrations/*_seguridad.sql);
// esto decide qué pantallas y acciones ofrece el servidor de Next.

export const ROLES = ["admin_nacional", "coordinador_rama", "organizacion"] as const;
export type Rol = (typeof ROLES)[number];
export type TipoEspacio = "nacional" | "rama" | "organizacion";

export const DATOS_ROL: Record<Rol, { nombre: string; descripcion: string; tipoEspacio: TipoEspacio }> = {
  admin_nacional: {
    nombre: "Administrador nacional",
    descripcion: "Acceso completo: usuarios, aprobación de contenido de todas las ramas y organizaciones.",
    tipoEspacio: "nacional",
  },
  coordinador_rama: {
    nombre: "Coordinador de rama",
    descripcion: "Gestiona el contenido de su rama. Lo que crea pasa por aprobación del nivel nacional.",
    tipoEspacio: "rama",
  },
  organizacion: {
    nombre: "Organización",
    descripcion: "Gestiona su propio apartado (por ejemplo, la RNDJ), sin acceso a las ramas.",
    tipoEspacio: "organizacion",
  },
};

export const esRol = (valor: unknown): valor is Rol => ROLES.includes(valor as Rol);

/** El rol y el tipo de espacio deben coincidir: un coordinador va con una rama, etc. */
export const espacioCorrespondeARol = (rol: Rol, tipo: TipoEspacio) => DATOS_ROL[rol].tipoEspacio === tipo;

export type Modulo = "dashboard" | "usuarios" | "cuenta" | "publicaciones" | "calendario" | "galeria";

const MODULOS: Record<Modulo, readonly Rol[]> = {
  dashboard: ROLES,
  cuenta: ROLES,
  publicaciones: ROLES,
  calendario: ROLES,
  galeria: ROLES,
  usuarios: ["admin_nacional"],
};

export const puedeVerModulo = (rol: Rol, modulo: Modulo) => MODULOS[modulo].includes(rol);

export interface PerfilPermisos { rol: Rol; espacio_id: string; activo: boolean }

/** ¿Puede crear o editar contenido de ese espacio? */
export const gestionaEspacio = (perfil: PerfilPermisos, espacioId: string) =>
  perfil.activo && (perfil.rol === "admin_nacional" || perfil.espacio_id === espacioId);

/** Solo el nivel nacional publica; los demás envían a revisión. */
export const puedePublicar = (perfil: PerfilPermisos) => perfil.activo && perfil.rol === "admin_nacional";

/** Acciones sobre otra cuenta: nunca sobre la propia (para no quedarse sin acceso). */
export function puedeCambiarCuenta(actor: PerfilPermisos & { id: string }, objetivoId: string,
  cambio: "editar" | "rol" | "estado" | "acceso") {
  if (!actor.activo || actor.rol !== "admin_nacional") return false;
  if (actor.id === objetivoId && (cambio === "rol" || cambio === "estado")) return false;
  return true;
}

/** Destino tras iniciar sesión: solo rutas internas del panel, nunca otro sitio. */
export function destinoSeguro(siguiente: unknown): string {
  if (typeof siguiente !== "string") return "/admin";
  if (!/^\/admin(\/[A-Za-z0-9\-_/]*)?(\?[A-Za-z0-9\-_=&%]*)?$/.test(siguiente)) return "/admin";
  if (siguiente.includes("//") || siguiente.startsWith("/admin/ingresar") || siguiente.startsWith("/admin/salir")) return "/admin";
  return siguiente;
}

// ── Contenido (publicaciones y eventos) ─────────────────────────────────────────────
// Mismas reglas que las políticas RLS de supabase/migrations/*_contenido.sql.

export const ESTADOS_CONTENIDO = ["borrador", "en_revision", "programado", "publicado", "rechazado", "archivado"] as const;
export type EstadoContenido = (typeof ESTADOS_CONTENIDO)[number];
export interface ContenidoPermisos { espacio_id: string; estado: EstadoContenido }

/** Programada cuya hora ya pasó: para el público ya está publicada. */
export function estadoVisible(estado: EstadoContenido, publicadoEn: string | null, ahora = new Date()) {
  return estado === "programado" && publicadoEn && new Date(publicadoEn) <= ahora ? "publicado" : estado;
}

/** Quien no es admin edita borradores, lo que está en revisión y lo rechazado (vuelve a revisión). */
export const puedeEditarContenido = (perfil: PerfilPermisos, c: ContenidoPermisos) =>
  puedePublicar(perfil) || (gestionaEspacio(perfil, c.espacio_id) && ["borrador", "en_revision", "rechazado"].includes(c.estado));

export const puedeEliminarContenido = (perfil: PerfilPermisos, c: ContenidoPermisos) =>
  puedePublicar(perfil) || (gestionaEspacio(perfil, c.espacio_id) && ["borrador", "rechazado"].includes(c.estado));

/** Cancelar un evento publicado avisa a las familias: lo puede hacer su propio espacio. */
export const puedeCancelarEvento = (perfil: PerfilPermisos, e: ContenidoPermisos & { cancelado: boolean }) =>
  gestionaEspacio(perfil, e.espacio_id) && e.estado === "publicado" && !e.cancelado;

// ── Galería ─────────────────────────────────────────────────────────────────────────

export type EstadoFoto = "pendiente" | "aprobada" | "rechazada";

export const puedeEditarFoto = (perfil: PerfilPermisos, f: { espacio_id: string; estado: EstadoFoto }) =>
  puedePublicar(perfil) || (gestionaEspacio(perfil, f.espacio_id) && f.estado !== "aprobada");

export const puedeEliminarFoto = puedeEditarFoto;

/** Una foto solo se aprueba con la revisión de privacidad completa (igual que el check de la base). */
export function revisionFotoCompleta(r: { politicaRevisada: boolean; menoresIdentificables: boolean; consentimientoConfirmado: boolean }) {
  if (!r.politicaRevisada) return "Confirma que revisaste la foto según la política de protección.";
  if (r.menoresIdentificables && !r.consentimientoConfirmado) {
    return "Aparecen menores identificables: confirma que hay autorización de sus familias o no la apruebes.";
  }
  return null;
}
