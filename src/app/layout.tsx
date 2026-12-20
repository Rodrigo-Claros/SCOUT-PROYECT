import type { Metadata, Viewport } from "next";
import { Montserrat, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import Encabezado from "@/components/Encabezado";
import PiePagina from "@/components/PiePagina";
import { getNavegacion, getOrganizacion } from "@/lib/data";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["600", "700", "800"] });
const sourceSans = Source_Sans_3({ variable: "--font-source-sans", subsets: ["latin"] });

const org = getOrganizacion();

export const metadata: Metadata = {
  title: { default: `${org.nombreCorto} · Vive la aventura`, template: `%s · ${org.nombreCorto}` },
  description: org.quienesSomos,
};

export const viewport: Viewport = { themeColor: "#4b12a3" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-SV" className={`${montserrat.variable} ${sourceSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-scout focus:shadow-lg"
        >
          Saltar al contenido
        </a>
        <Encabezado navegacion={getNavegacion()} nombre={org.nombreCorto} />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <PiePagina organizacion={org} navegacion={getNavegacion()} />
      </body>
    </html>
  );
}
