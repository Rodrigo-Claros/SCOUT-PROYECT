"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icono, { type NombreIcono } from "@/components/Icono";
import { Emblema } from "@/components/Logo";

export interface ItemNavegacion { titulo: string; href: string; icono: NombreIcono }

function Marca() {
  return (
    <Link href="/admin" className="flex items-center gap-3 rounded-sm">
      <Emblema className="size-11" />
      <span className="leading-tight">
        <span className="block font-titulo text-base font-extrabold leading-[1.05] font-stretch-[112%]">Scouts de<br />El Salvador</span>
        <span className="block text-[0.9375rem] text-sobre-morado">Panel administrativo</span>
      </span>
    </Link>
  );
}

function Enlaces({ items, alNavegar }: { items: ItemNavegacion[]; alNavegar?: () => void }) {
  const ruta = usePathname();
  return (
    <ul className="grid gap-1">
      {items.map((i) => {
        const actual = i.href === "/admin" ? ruta === "/admin" : ruta === i.href || ruta.startsWith(`${i.href}/`);
        return (
          <li key={i.href}>
            <Link href={i.href} onClick={alNavegar} aria-current={actual ? "page" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-md px-3 font-bold ${actual ? "bg-white text-scout" : "text-white hover:bg-white/12"}`}>
              <Icono nombre={i.icono} className="size-5" />
              {i.titulo}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function PieBarra() {
  return (
    <a href="/" target="_blank" rel="noopener" className="flex min-h-12 items-center gap-3 rounded-md px-3 text-sobre-morado hover:bg-white/12 hover:text-white">
      <Icono nombre="externo" className="size-5" />
      Ver el sitio público <span aria-hidden="true">↗</span><span className="sr-only">(se abre en otra pestaña)</span>
    </a>
  );
}

/** Barra fija en computadora; en tablet y móvil se abre como panel desde el botón «Menú». */
export default function BarraLateral({ items }: { items: ItemNavegacion[] }) {
  const [abierta, setAbierta] = useState(false);
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (abierta && !d.open) d.showModal();
    if (!abierta && d.open) d.close();
  }, [abierta]);

  return (
    <>
      <aside className="sobre-morado sticky top-0 hidden h-svh w-72 shrink-0 flex-col gap-8 overflow-y-auto bg-scout-oscuro px-4 py-6 text-white lg:flex">
        <div className="px-2"><Marca /></div>
        <nav aria-label="Panel" className="flex-1"><Enlaces items={items} /></nav>
        <PieBarra />
      </aside>

      <div className="sobre-morado flex items-center justify-between gap-3 bg-scout-oscuro px-4 py-3 text-white lg:hidden">
        <Marca />
        <button type="button" onClick={() => setAbierta(true)} aria-haspopup="dialog" aria-expanded={abierta}
          className="flex min-h-11 items-center gap-2 rounded-md border-2 border-white/70 px-3 font-bold">
          <Icono nombre="menu" className="size-5" /> Menú
        </button>
      </div>

      <dialog ref={dialogo} onClose={() => setAbierta(false)} aria-label="Menú del panel"
        className="sobre-morado m-0 ml-auto h-svh max-h-none w-[min(20rem,88vw)] bg-scout-oscuro p-0 text-white backdrop:bg-scout-oscuro/60 lg:hidden">
        <div className="flex h-full flex-col gap-6 px-4 py-5">
          <div className="flex justify-end">
            <button type="button" onClick={() => setAbierta(false)}
              className="flex min-h-11 items-center gap-2 rounded-md px-3 font-bold hover:bg-white/12">
              <Icono nombre="cerrar" className="size-5" /> Cerrar
            </button>
          </div>
          <nav aria-label="Panel" className="flex-1"><Enlaces items={items} alNavegar={() => setAbierta(false)} /></nav>
          <PieBarra />
        </div>
      </dialog>
    </>
  );
}
