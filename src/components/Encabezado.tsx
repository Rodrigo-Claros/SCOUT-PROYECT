"use client";

import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ItemMenu, Navegacion, RamaMenu } from "@/types";
import Icono from "./Icono";
import Insignia from "./Insignia";
import Logo from "./Logo";

interface Props { navegacion: Navegacion; ramas: RamaMenu[]; nombre: string; telefono: string }
/** "buscar", "movil" o el href del menú abierto. */
type Panel = string | null;

/** Versión que marca la sección activa (lee la ruta, va dentro de Suspense). */
export function EncabezadoConRuta(props: Props) {
  return <Encabezado {...props} ruta={usePathname()} />;
}

const sinAncla = (href: string) => href.split("#")[0];
const esActivo = (item: ItemMenu, ruta?: string) =>
  !!ruta && [item.href, ...(item.hijos ?? []).map((h) => sinAncla(h.href))].some((h) => ruta === h || ruta.startsWith(`${h}/`));

export default function Encabezado({ navegacion, ramas, nombre, telefono, ruta }: Props & { ruta?: string }) {
  const [panel, setPanel] = useState<Panel>(null);
  const ref = useRef<HTMLElement>(null);
  const items = navegacion.principal.filter((i) => !i.destacado);
  const destacado = navegacion.principal.find((i) => i.destacado);

  const cerrar = () => setPanel(null);
  const alternar = (p: Panel) => setPanel(panel === p ? null : p);

  // Se cierra con Escape (devolviendo el foco a su botón) o al pulsar fuera.
  useEffect(() => {
    if (!panel) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      ref.current?.querySelector<HTMLElement>('button[aria-expanded="true"]')?.focus();
      setPanel(null);
    };
    const fuera = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setPanel(null);
    };
    window.addEventListener("keydown", tecla);
    window.addEventListener("pointerdown", fuera);
    return () => {
      window.removeEventListener("keydown", tecla);
      window.removeEventListener("pointerdown", fuera);
    };
  }, [panel]);

  const claseItem = (activo: boolean, abierto = false) =>
    `flex items-center gap-1.5 border-y-3 border-t-transparent px-3 text-base font-semibold text-white hover:bg-white/12 ${
      activo || abierto ? "border-b-white" : "border-b-transparent"} ${abierto ? "bg-white/14" : ""}`;

  return (
    <header ref={ref} className="sobre-morado sticky top-0 z-40 bg-scout text-white">
      <div className="contenedor flex h-16 items-center justify-between gap-4 xl:h-18">
        <Link href="/" onClick={cerrar} className="flex min-h-11 items-center" aria-label={`${nombre}, inicio`}>
          <Logo />
        </Link>

        <nav aria-label="Navegación principal" className="hidden self-stretch xl:block">
          <ul className="flex h-full">
            {items.map((item) => (
              <li key={item.href} className="flex">
                {item.hijos ? (
                  <button type="button" aria-expanded={panel === item.href} onClick={() => alternar(item.href)}
                    className={claseItem(esActivo(item, ruta), panel === item.href)}>
                    {item.titulo}
                    <Icono nombre="abajo" grosor={2.5} className={`size-3.5 ${panel === item.href ? "rotate-180" : ""}`} />
                  </button>
                ) : (
                  <Link href={item.href} onClick={cerrar} aria-current={ruta === item.href ? "page" : undefined}
                    className={claseItem(esActivo(item, ruta))}>
                    {item.titulo}
                  </Link>
                )}
                {item.hijos && panel === item.href && (
                  <div className="absolute inset-x-0 top-full border-b-4 border-scout sobre-blanco bg-white text-tinta shadow-flotante">
                    {item.href === "/ramas" ? <MenuRamas ramas={ramas} cerrar={cerrar} /> : <MenuGrupos item={item} cerrar={cerrar} />}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button type="button" aria-label="Buscar en el sitio" aria-expanded={panel === "buscar"} onClick={() => alternar("buscar")}
            className="flex size-11 items-center justify-center rounded-sm border border-transparent hover:bg-white/12 xl:border-white/45">
            <Icono nombre="buscar" grosor={2} className="size-5.5 xl:size-5" />
          </button>
          {destacado && (
            <Link href={destacado.href} onClick={cerrar} className="btn btn-blanco hidden sm:inline-flex">{destacado.titulo}</Link>
          )}
          <button type="button" aria-expanded={panel === "movil"} aria-controls="menu-movil" onClick={() => alternar("movil")}
            className={`flex min-h-11 items-center gap-2 rounded-sm border border-white/50 px-3 text-base font-bold xl:hidden ${panel === "movil" ? "bg-white/16" : ""}`}>
            <Icono nombre={panel === "movil" ? "cerrar" : "menu"} grosor={2.2} className="size-5" />
            {panel === "movil" ? "Cerrar" : "Menú"}
          </button>
        </div>
      </div>

      {panel === "buscar" && (
        <div className="absolute inset-x-0 top-full border-b border-borde sobre-blanco bg-white text-tinta shadow-flotante">
          <Form action="/buscar" role="search" onSubmit={cerrar} className="contenedor flex flex-wrap items-center gap-3 py-4.5">
            <label htmlFor="q" className="font-bold">Buscar en el sitio</label>
            <input id="q" name="q" type="search" required autoFocus placeholder="Cursos, manuales, noticias, eventos…"
              className="campo min-w-0 flex-[1_1_16rem]" />
            <button type="submit" className="btn btn-principal max-sm:w-full">Buscar</button>
          </Form>
        </div>
      )}

      <nav id="menu-movil" aria-label="Menú principal" hidden={panel !== "movil"}
        className="sobre-blanco absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t-4 border-scout-oscuro bg-white px-4 pb-28 pt-2 xl:hidden">
        <ul>
          {items.map((item) => <ItemMovil key={item.href} item={item} ruta={ruta} cerrar={cerrar} />)}
        </ul>
        {destacado && (
          <Link href={destacado.href} onClick={cerrar} className="btn btn-principal btn-grande mt-5 w-full">Únete a los scouts</Link>
        )}
        <a href={`tel:${telefono.replace(/[^+\d]/g, "")}`} className="enlace mt-2 w-full justify-center">Llamar al {telefono}</a>
      </nav>
    </header>
  );
}

function MenuGrupos({ item, cerrar }: { item: ItemMenu; cerrar: () => void }) {
  const grupos = [...new Set(item.hijos!.map((h) => h.grupo ?? item.titulo))];
  return (
    <div className="contenedor grid grid-cols-3 gap-12 py-8">
      {grupos.map((g) => (
        <div key={g}>
          <p className="px-2.5 pb-2 text-sm font-bold uppercase tracking-[0.08em] text-scout-medio">{g}</p>
          <ul>
            {item.hijos!.filter((h) => (h.grupo ?? item.titulo) === g).map((h) => (
              <li key={h.href}>
                <Link href={h.href} onClick={cerrar}
                  className="flex min-h-11 items-center gap-2.5 rounded-sm px-2.5 text-base font-semibold hover:bg-scout-claro">
                  {h.punto && <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: h.punto }} />}
                  {h.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="self-start rounded-lg bg-scout-claro px-6 py-5">
        <p className="font-titulo text-lg font-bold text-scout font-stretch-[110%]">Un movimiento mundial y voluntario</p>
        <p className="mt-2 text-base text-gris">De jóvenes y personas adultas, que complementa la educación de la familia y la escuela.</p>
      </div>
    </div>
  );
}

function MenuRamas({ ramas, cerrar }: { ramas: RamaMenu[]; cerrar: () => void }) {
  return (
    <ul className="contenedor grid grid-cols-5 gap-3 py-7">
      {ramas.map((r) => (
        <li key={r.href}>
          <Link href={r.href} onClick={cerrar}
            className="flex h-full items-center gap-3 rounded-sm px-3 py-3 hover:bg-scout-claro">
            <Insignia id={r.insignia} className="size-11 object-contain" />
            <span className="leading-tight">
              <span className="block font-titulo text-lg font-bold text-scout font-stretch-[110%]">{r.nombre}</span>
              <span className="text-[0.9375rem] text-gris">{r.detalle}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ItemMovil({ item, ruta, cerrar }: { item: ItemMenu; ruta?: string; cerrar: () => void }) {
  const [abierto, setAbierto] = useState(false);
  const clase = "flex min-h-14 w-full items-center justify-between border-b border-borde px-1 text-left font-titulo text-[1.3125rem] font-extrabold text-scout-oscuro font-stretch-[110%]";
  if (!item.hijos) {
    return (
      <li>
        <Link href={item.href} onClick={cerrar} aria-current={ruta === item.href ? "page" : undefined} className={clase}>{item.titulo}</Link>
      </li>
    );
  }
  return (
    <li>
      <button type="button" aria-expanded={abierto} onClick={() => setAbierto(!abierto)} className={clase}>
        {item.titulo}<span aria-hidden="true" className="text-scout">{abierto ? "−" : "+"}</span>
      </button>
      {abierto && (
        <ul className="my-2 bg-scout-claro px-3 py-1">
          {item.hijos.map((h) => (
            <li key={h.href}>
              <Link href={h.href} onClick={cerrar}
                className="flex min-h-11 items-center gap-2.5 font-semibold text-scout underline underline-offset-4">
                {h.punto && <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: h.punto }} />}
                {h.titulo}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
