"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icono, { type NombreIcono } from "./Icono";

const ACCESOS: { titulo: string; href: string; icono: NombreIcono }[] = [
  { titulo: "Inicio", href: "/", icono: "inicio" },
  { titulo: "Cursos", href: "/adultos/cursos", icono: "cursos" },
  { titulo: "Calendario", href: "/calendario", icono: "calendario" },
  { titulo: "Únete", href: "/unete", icono: "inscripcion" },
];

/** Accesos directos fijos en el teléfono. */
export default function BarraInferior() {
  const ruta = usePathname();
  return (
    <nav aria-label="Navegación inferior" className="sticky bottom-0 z-30 border-t border-borde bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-4 px-1 pb-1.5">
        {ACCESOS.map((a) => {
          const activo = ruta === a.href;
          return (
            <li key={a.href}>
              <Link href={a.href} aria-current={activo ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 border-t-3 text-sm font-bold leading-tight ${
                  activo ? "border-scout text-scout" : "border-transparent text-gris"}`}>
                <Icono nombre={a.icono} grosor={2} className="size-5.5" />
                {a.titulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
