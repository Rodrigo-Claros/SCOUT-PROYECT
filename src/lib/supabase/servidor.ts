import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/supabase";
import { configPublica, opcionesCookie } from "./config";

/**
 * Cliente con la sesión de quien hace la petición. Todas las consultas pasan por RLS,
 * así que la base solo devuelve y acepta lo que esa persona puede ver o cambiar.
 */
export async function clienteSesion() {
  const config = configPublica();
  if (!config) throw new Error("Supabase no está configurado");
  const almacen = await cookies();
  return createServerClient<Database>(config.url, config.clave, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (nuevas) => {
        try {
          for (const { name, value, options } of nuevas) almacen.set(name, value, { ...options, ...opcionesCookie });
        } catch {
          // En un Server Component no se pueden escribir cookies; el proxy renueva la sesión.
        }
      },
    },
  });
}

/** Cliente sin sesión (no lee ni escribe cookies): para verificar una contraseña o pedir un correo. */
export function clienteAnonimo() {
  const config = configPublica();
  if (!config) throw new Error("Supabase no está configurado");
  return createClient<Database>(config.url, config.clave, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
