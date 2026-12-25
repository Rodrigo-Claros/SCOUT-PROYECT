"use client";

import { usePathname } from "next/navigation";

/** El encabezado, el pie y la barra inferior del sitio no se muestran dentro del panel (/admin). */
export default function SoloSitioPublico({ children }: { children: React.ReactNode }) {
  const ruta = usePathname();
  return ruta === "/admin" || ruta.startsWith("/admin/") ? null : children;
}
