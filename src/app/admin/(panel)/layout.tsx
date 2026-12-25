import { Suspense } from "react";
import BarraLateral, { type ItemNavegacion } from "@/components/admin/BarraLateral";
import Icono from "@/components/Icono";
import { Avatar, EtiquetaRol } from "@/components/admin/ui";
import { puedeVerModulo } from "@/lib/admin/permisos";
import { exigirSesion } from "@/lib/admin/sesion";
import { cerrarSesion } from "./acciones";

async function Marco({ children }: { children: React.ReactNode }) {
  const { perfil } = await exigirSesion();
  const items: ItemNavegacion[] = [
    { titulo: "Panel", href: "/admin", icono: "panel" },
    { titulo: "Publicaciones", href: "/admin/publicaciones", icono: "noticias" },
    { titulo: "Calendario", href: "/admin/calendario", icono: "calendario" },
    { titulo: "Galería", href: "/admin/galeria", icono: "foto" },
    ...(puedeVerModulo(perfil.rol, "usuarios") ? [{ titulo: "Usuarios", href: "/admin/usuarios", icono: "usuarios" } as const] : []),
    { titulo: "Mi cuenta", href: "/admin/cuenta", icono: "llave" },
  ];
  return (
    <div className="lg:flex">
      <a href="#panel-contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-sm focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-scout">
        Saltar al contenido del panel
      </a>
      <BarraLateral items={items} />
      <div className="min-w-0 flex-1">
        <header className="border-b border-borde bg-white">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3 lg:px-10">
            <p className="text-[0.9375rem] text-gris">
              Espacio: <strong className="text-scout-oscuro">{perfil.espacio?.nombre ?? perfil.espacio_id}</strong>
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <Avatar nombre={perfil.nombre} />
                <div className="leading-tight">
                  <p className="font-bold text-scout-oscuro">{perfil.nombre}</p>
                  <EtiquetaRol rol={perfil.rol} />
                </div>
              </div>
              <form action={cerrarSesion}>
                <button type="submit" className="btn btn-secundario min-h-11 px-3">
                  <Icono nombre="salir" className="size-5" /> Salir
                </button>
              </form>
            </div>
          </div>
        </header>
        <div id="panel-contenido" tabIndex={-1} className="px-5 py-8 outline-none lg:px-10 lg:py-10">{children}</div>
      </div>
    </div>
  );
}

function Cargando() {
  return (
    <div className="flex min-h-svh items-center justify-center" role="status">
      <p className="font-bold text-scout">Cargando el panel…</p>
    </div>
  );
}

export default function LayoutPanel({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Cargando />}><Marco>{children}</Marco></Suspense>;
}
