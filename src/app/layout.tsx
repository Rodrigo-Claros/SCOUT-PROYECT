import type { Metadata, Viewport } from "next";
import { Archivo, Source_Sans_3 } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import BarraInferior from "@/components/BarraInferior";
import Encabezado, { EncabezadoConRuta } from "@/components/Encabezado";
import PiePagina from "@/components/PiePagina";
import SoloSitioPublico from "@/components/SoloSitioPublico";
import { getMenuRamas, getNavegacion, getOrganizacion } from "@/lib/data";

// Variable con eje de ancho: los títulos usan 106–118 %.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const sourceSans = Source_Sans_3({ variable: "--font-source-sans", subsets: ["latin"] });

const org = getOrganizacion();

export const metadata: Metadata = {
  title: { default: `${org.nombreCorto} · Vive la aventura`, template: `%s · ${org.nombreCorto}` },
  description: org.quienesSomos,
};

export const viewport: Viewport = { themeColor: "#4c13a1" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  const menu = { navegacion: getNavegacion(), ramas: getMenuRamas(), nombre: org.nombreCorto, telefono: org.contacto.telefono };
  return (
    <html lang="es-SV" className={`${archivo.variable} ${sourceSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-sm focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-scout">
          Saltar al contenido
        </a>
        <div data-sitio-publico className="contents">
          <Suspense fallback={<Encabezado {...menu} />}>
            <SoloSitioPublico><EncabezadoConRuta {...menu} /></SoloSitioPublico>
          </Suspense>
        </div>
        <main id="contenido" className="flex-1">{children}</main>
        <div data-sitio-publico className="contents">
          <Suspense fallback={<PiePagina organizacion={org} navegacion={menu.navegacion} />}>
            <SoloSitioPublico><PiePagina organizacion={org} navegacion={menu.navegacion} /></SoloSitioPublico>
          </Suspense>
          <Suspense>
            <SoloSitioPublico><BarraInferior /></SoloSitioPublico>
          </Suspense>
        </div>
      </body>
    </html>
  );
}
