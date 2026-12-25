// Modelo de datos del prototipo — Scouts de El Salvador
// Cada tipo corresponde a un archivo en src/data/*.json

import type { InsigniaId } from "@/lib/insignias";

export type RamaId = "manada" | "scouts" | "caminantes" | "rovers";
export type CategoriaEventoId =
  | RamaId | "adultos" | "nacional" | "red-jovenes" | "mundo-mejor" | "todas" | "internacional";
export type DiaSemana = "sabado" | "domingo" | "lunes" | "martes" | "miercoles" | "jueves" | "viernes";

export interface Organizacion {
  nombre: string; siglas: string; nombreCorto: string; lema: string; sitioActual: string;
  contacto: {
    direccion: string; telefono: string; whatsapp: string | null; horarioAtencion: string | null;
    correos: { area: string; email: string }[];
    mapa: { lat: number; lng: number } | null;
  };
  redes: { red: "facebook" | "instagram" | "x" | "tiktok" | "youtube"; url: string }[];
  pagos: { banco: string; tipoCuenta: string; numeroCuenta: string; titular: string; nota?: string };
  quienesSomos: string; mision: string;
  vision: { texto: string | null; textoAnterior?: string; nota?: string };
  promesa: string;
  leyScout: { n: number; titulo: string; texto: string }[];
  simbolos: { marcaNacional: string; simboloNacional: string };
  politicas: string[];
  alianzas: { nombre: string; desde: string; descripcion: string }[];
  plataformas: { nombre: string; descripcion: string; url: string | null }[];
}

export interface Rama {
  id: RamaId; nombre: string; miembros: string;
  edadMin: number; edadMax: number; edadConfirmada: boolean;
  color: string; marcoSimbolico: string; lema: string | null;
  resumen: string; descripcion: string; roles?: string[];
  evento: string; urlActual: string; nota?: string;
}

export interface Provincia { id: string; nombre: string; nota?: string }
export interface Distrito { id: string; nombre: string; provinciaId: string; comisionado: string | null }
export interface Estructura { provincias: Provincia[]; distritos: Distrito[] }

export interface Departamento { id: string; nombre: string; centro: { lat: number; lng: number } }

export interface Grupo {
  id: string; numero: number; nombre: string | null;
  distritoId: string; departamentoId: string; lugarReunion: string | null;
  horario: { dia: DiaSemana; inicio: string; fin: string; fuente: string; confirmado: boolean } | null;
  coordenadas: { lat: number; lng: number } | null;
  ramas: RamaId[];                       // vacío = por confirmar
  contacto: { nombre?: string; telefono?: string; email?: string; whatsapp?: string } | null;
  activo: boolean;
}

export interface Evento {
  id: string; titulo: string;
  fechaInicio: string | null; fechaFin: string | null; anio?: number;   // ISO YYYY-MM-DD
  categoria: CategoriaEventoId; ambito: "nacional" | "internacional";
  lugar: string | null; descripcion: string | null; inscripcionUrl: string | null; fuente: string;
  // Solo los eventos publicados desde el panel:
  cancelado?: boolean; motivoCancelacion?: string | null;
  horario?: string | null;                 // "8:00 a. m. a 12:00 m."
  inscripcion?: { detalle: string | null; hasta: string | null; cupos: number | null } | null;
  imagen?: ImagenPublica | null;
  espacioId?: string;
}
/** Foto aprobada en la galería del panel (ya optimizada en WebP). */
export interface ImagenPublica { src: string; mini: string; alt: string; ancho: number; alto: number }
export interface CategoriaEvento { id: CategoriaEventoId; nombre: string; color: string }

export interface Curso {
  id: string; nombre: string; nivel: number | null;
  modalidad: "virtual" | "presencial" | "mixta" | null;
  obligatorio: boolean; otorga: string | null; requisitos: string[];
  participantes2025: number | null;
  // Ficha para la portada y el catálogo. null = por confirmar.
  tipo: string | null; descripcion: string | null;
  estado: EstadoCurso | null; fecha: string | null;
  inscripcionUrl: string | null; destacado: boolean; nota?: string;
}
export type EstadoCurso = "proximamente" | "abierto" | "en-curso" | "finalizado";

export interface Certificado {
  id: string; emisor: string; nombre: string; descripcion: string;
  plataforma: string; url: string; accion: string; nota?: string;
}

// Uniforme e insignias por rama (Manual del Uniforme Scout 2022)
export interface Distintivo { titulo: string; texto: string }
export interface EtapaProgresion { nombre: string; insignia: InsigniaId | null; texto: string }
export interface UniformeRama {
  antetitulo: string; insignia: InsigniaId; simbolismo: Distintivo;
  cinta: string | null; progresion: string; etapas: EtapaProgresion[];
  otras: Distintivo[]; llamado: string;
}
export interface Uniforme { fuente: string; ramas: Record<RamaId, UniformeRama>; dirigencia: Distintivo[] }

/** Espacio para fotografía. src null = se muestra un marcador con la etiqueta. */
export interface Foto { src: string | null; alt: string; etiqueta: string }

// Apartados nacionales (redes y equipos de la Asociación), cada uno con sus colores.
export interface TemaApartado { marca: string; acento: string; secundario: string; acentoTexto: string; sobreAcento: string; suave: string }
export interface ColorMarca { nombre: string; hex: string; muestra: string; uso: string; contraste: string }
interface BloqueApartado { antetitulo: string; titulo: string }
export interface Apartado {
  id: string; nombre: string; sigla: string; antetitulo: string; lema: string; resumen: string;
  logo: Foto; tema: TemaApartado; etiquetas: string[];
  instagram: { usuario: string; url: string; texto: string };
  album: { url: string; texto: string };
  fotos: { principal: Foto; secundaria: Foto; galeria: Foto[] };
  quienes: BloqueApartado & { texto: string; antecedente: { titulo: string; texto: string }; pendiente: string };
  iniciativas: BloqueApartado & { items: { cifra: string; titulo: string; texto: string }[]; nota: string };
  galeria: BloqueApartado & { enlace: string };
  identidad: BloqueApartado & { colores: ColorMarca[]; nota: string };
  tarjeta: { boton: string };
  llamado: { titulo: string; boton: string };
  fuentes: string;
}

export type CategoriaDocumentoId =
  | "inscripciones" | "programa-jovenes" | "formacion-adultos" | "seguridad-y-salidas"
  | "uniforme-y-marca" | "reconocimientos" | "calendario" | "transparencia" | "planeacion"
  | "programas-mundiales" | "politicas" | "comunicados" | "eventos-historicos";
export interface Documento {
  id: string; titulo: string; categoria: CategoriaDocumentoId; serie: string | null;
  anio: number; fechaPublicacion: string; url: string; vigente: boolean;
  formato: "pdf"; notaVigencia: string | null;
}
export interface CategoriaDocumento { id: CategoriaDocumentoId; nombre: string; publico: string[] }

export interface Noticia {
  id: string; slug: string; titulo: string; fecha: string;
  tipo: "noticia" | "documento" | "convocatoria" | "comunicado" | "cronica"; categorias: (string | undefined)[];
  resumen: string | null; imagen: string | null; urlOriginal: string;
  /** Publicada desde el panel: se lee en el sitio (/noticias/[slug]), no en el sitio anterior. */
  interna?: boolean;
  portada?: ImagenPublica | null;
  espacioId?: string;
}

export interface Programa { id: string; nombre: string; descripcion: string; contacto: string | null }
export interface Pregunta { pregunta: string; respuesta: string | null; categoria: string; nota?: string }
export interface Estadisticas {
  anio: number; fuente: string; gruposActivos: number; distritos: number;
  adultosEnCursos: number; insigniasMaderaEntregadas: number; eventosNacionales: number;
  miembrosInscritos: number | null; nota?: string;
}
export interface ItemMenu { titulo: string; href: string; destacado?: boolean; hijos?: ItemMenu[]; grupo?: string; punto?: string }
export interface RamaMenu { nombre: string; href: string; detalle: string; insignia: InsigniaId }
export interface ResultadoBusqueda { tipo: string; titulo: string; detalle: string | null; href: string; externo: boolean }
export interface Navegacion { principal: ItemMenu[]; llamadasAccion: { titulo: string; href: string }[] }
