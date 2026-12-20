// Registro de imágenes de insignias (public/insignias) con su tamaño real.
// Fuente: Manual del Uniforme Scout 2022.
import insignias from "@/data/insignias.json";

export type InsigniaId = keyof typeof insignias;
export const getInsignia = (id: InsigniaId) => insignias[id];
