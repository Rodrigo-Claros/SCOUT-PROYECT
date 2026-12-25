import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { configPublica, opcionesCookie } from "@/lib/supabase/config";

// Solo corre en /admin: renueva la sesión de Supabase y manda a iniciar sesión a quien no la tiene.
// Es una comprobación rápida; los permisos reales se verifican en el servidor (DAL) y en la base (RLS).

const SIN_SESION = ["/admin/ingresar", "/admin/recuperar", "/admin/confirmar", "/admin/salir"];

export async function proxy(request: NextRequest) {
  const config = configPublica();
  if (!config) return NextResponse.next(); // el panel muestra «sin configurar»

  let respuesta = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.clave, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (nuevas, cabeceras) => {
        for (const { name, value } of nuevas) request.cookies.set(name, value);
        respuesta = NextResponse.next({ request });
        for (const { name, value, options } of nuevas) respuesta.cookies.set(name, value, { ...options, ...opcionesCookie });
        for (const [clave, valor] of Object.entries(cabeceras)) respuesta.headers.set(clave, valor);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const conSesion = Boolean(data?.claims?.sub);
  const ruta = request.nextUrl.pathname;
  const libre = SIN_SESION.some((r) => ruta === r || ruta.startsWith(`${r}/`));

  const redirigir = (destino: URL) => {
    const r = NextResponse.redirect(destino);
    for (const c of respuesta.cookies.getAll()) r.cookies.set(c);
    return r;
  };

  if (!conSesion && !libre) {
    const destino = new URL("/admin/ingresar", request.url);
    if (ruta !== "/admin") destino.searchParams.set("siguiente", ruta);
    return redirigir(destino);
  }
  if (conSesion && ruta === "/admin/ingresar") return redirigir(new URL("/admin", request.url));

  respuesta.headers.set("X-Robots-Tag", "noindex, nofollow");
  respuesta.headers.set("Cache-Control", "private, no-store");
  return respuesta;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
