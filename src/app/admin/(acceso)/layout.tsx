import Link from "next/link";
import { Emblema } from "@/components/Logo";

// Pantallas sin sesión: tarjeta centrada sobre la franja morada institucional.
export default function LayoutAcceso({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="sobre-morado flex flex-col justify-between gap-8 bg-scout px-6 py-8 text-white lg:px-14 lg:py-12">
        <Link href="/" className="flex w-fit items-center gap-3 rounded-sm">
          <Emblema className="size-12" />
          <span className="font-titulo text-lg font-extrabold leading-[1.05] font-stretch-[112%]">Scouts de<br />El Salvador</span>
        </Link>
        <div className="max-lg:hidden">
          <p className="antetitulo text-sobre-morado!">Panel administrativo</p>
          <p className="mt-3 max-w-[18ch] font-titulo text-[2.75rem] font-extrabold leading-[1.05] font-stretch-[112%]">
            Gestiona el contenido del sitio
          </p>
          <p className="mt-4 max-w-[44ch] text-sobre-morado">
            Acceso solo para el equipo nacional, las coordinaciones de rama y las organizaciones autorizadas.
          </p>
        </div>
        <Link href="/" className="w-fit text-sobre-morado underline underline-offset-4 hover:text-white max-lg:hidden">
          ← Volver al sitio público
        </Link>
      </div>
      <div className="flex items-start justify-center px-5 py-10 lg:items-center lg:px-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
