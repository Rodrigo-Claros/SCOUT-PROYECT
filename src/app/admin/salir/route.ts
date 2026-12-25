import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { clienteSesion } from "@/lib/supabase/servidor";

// Cierra una sesión que ya no sirve (cuenta desactivada, sin perfil o sesión vencida) y borra sus cookies.
// El cierre normal desde el panel usa la Server Action cerrarSesion.
const AVISOS: Record<string, string> = { inactiva: "cuenta-inactiva", sesion: "sesion-vencida" };

export async function GET(request: NextRequest) {
  if (supabaseConfigurado()) {
    try {
      await (await clienteSesion()).auth.signOut({ scope: "local" });
    } catch {
      // si Auth no responde, igual se borran las cookies abajo
    }
  }
  const destino = new URL("/admin/ingresar", request.url);
  destino.searchParams.set("aviso", AVISOS[request.nextUrl.searchParams.get("motivo") ?? ""] ?? "sesion-cerrada");
  const respuesta = NextResponse.redirect(destino, { status: 303 });
  for (const c of request.cookies.getAll()) {
    if (c.name.startsWith("sb-")) respuesta.cookies.delete(c.name);
  }
  return respuesta;
}
