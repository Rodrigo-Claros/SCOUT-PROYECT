import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { configPublica } from "./config";

/**
 * Cliente con la clave secreta: salta RLS. Úsalo solo para lo que la API de sesión no permite
 * (crear cuentas, generar enlaces, bloquear el acceso) y siempre después de verificar al
 * administrador con exigirModulo("usuarios").
 */
export function clienteServicio() {
  const config = configPublica();
  const secreta = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !secreta) throw new Error("Falta la clave secreta de Supabase");
  return createClient<Database>(config.url, secreta, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
