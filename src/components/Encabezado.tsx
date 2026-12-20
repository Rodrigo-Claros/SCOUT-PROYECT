"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ItemMenu, Navegacion } from "@/types";
import Logo from "./Logo";

export default function Encabezado({ navegacion, nombre }: { navegacion: Navegacion; nombre: string }) {
  const [abierto, setAbierto] = useState(false);
  const [submenu, setSubmenu] = useState<string | null>(null);
  const items = navegacion.principal.filter((i) => !i.destacado);
  const destacado = navegacion.principal.find((i) => i.destacado);

  // Cerrar con Escape.
  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAbierto(false);
        setSubmenu(null);
      }
    };
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, []);

  const cerrar = () => {
    setAbierto(false);
    setSubmenu(null);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/95 backdrop-blur">
      <div className="contenedor flex h-16 items-center justify-between gap-4">
        <Link href="/" onClick={cerrar} className="flex min-h-11 items-center rounded-lg" aria-label={`${nombre}, inicio`}>
          <Logo nombre={nombre} />
        </Link>

        {/* Menú de escritorio */}
        <nav aria-label="Menú principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => (
              <ItemEscritorio key={item.href} item={item} abierto={submenu === item.href}
                alternar={() => setSubmenu(submenu === item.href ? null : item.href)} cerrar={cerrar} />
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {destacado && (
            <Link href={destacado.href} onClick={cerrar} className="btn bg-scout text-white hover:bg-scout-oscuro">
              {destacado.titulo}
            </Link>
          )}
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-scout hover:bg-scout-claro lg:hidden"
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setAbierto(!abierto)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              {abierto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      <nav id="menu-movil" aria-label="Menú principal" hidden={!abierto}
        className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-black/5 bg-white lg:hidden">
        <ul className="contenedor py-3">
          {items.map((item) => (
            <li key={item.href} className="border-b border-black/5 last:border-0">
              <Link href={item.href} onClick={cerrar}
                className="flex min-h-12 items-center font-titulo font-bold text-tinta hover:text-scout">
                {item.titulo}
              </Link>
              {item.hijos && (
                <ul className="mb-2 ml-3 border-l-2 border-scout-claro pl-3">
                  {item.hijos.filter((h) => h.href !== item.href).map((h) => (
                    <li key={h.href}>
                      <Link href={h.href} onClick={cerrar} className="flex min-h-11 items-center text-gris hover:text-scout">
                        {h.titulo}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

function ItemEscritorio({ item, abierto, alternar, cerrar }:
  { item: ItemMenu; abierto: boolean; alternar: () => void; cerrar: () => void }) {
  const clase = "flex min-h-11 items-center gap-1 rounded-full px-3 text-[0.95rem] font-semibold text-tinta hover:bg-scout-claro hover:text-scout";
  if (!item.hijos) {
    return (
      <li>
        <Link href={item.href} onClick={cerrar} className={clase}>{item.titulo}</Link>
      </li>
    );
  }
  return (
    <li className="relative">
      <button type="button" className={clase} aria-expanded={abierto} onClick={alternar}>
        {item.titulo}
        <svg viewBox="0 0 20 20" className={`h-4 w-4 transition-transform ${abierto ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true">
          <path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z" />
        </svg>
      </button>
      {abierto && (
        <ul className="absolute left-0 top-full mt-2 w-56 rounded-2xl border border-black/5 bg-white p-2 shadow-xl">
          {item.hijos.map((h) => (
            <li key={h.href}>
              <Link href={h.href} onClick={cerrar}
                className="flex min-h-11 items-center rounded-xl px-3 text-tinta hover:bg-scout-claro hover:text-scout">
                {h.titulo}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
