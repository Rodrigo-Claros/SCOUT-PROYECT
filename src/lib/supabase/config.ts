// Variables de entorno de Supabase (ver README, sección «Panel administrativo»).
// La URL y la clave pública pueden llegar al navegador; la clave secreta, nunca.

export function configPublica() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && clave ? { url, clave } : null;
}

/** El panel funciona solo con las tres variables; el sitio público no las necesita. */
export const supabaseConfigurado = () =>
  configPublica() !== null && Boolean(process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY);

/** Cookies de sesión: solo el servidor las lee (httpOnly) y solo viajan por HTTPS en producción. */
export const opcionesCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
