import Link from "next/link";
import { getMenuRamas } from "@/lib/data";

/** Pestañas para pasar de una rama a otra. */
export default function SubnavRamas({ actual }: { actual: string }) {
  return (
    <nav aria-label="Ramas" className="border-b border-borde bg-white">
      <ul className="contenedor flex overflow-x-auto">
        {getMenuRamas().map((r) => {
          const activa = r.href === actual;
          return (
            <li key={r.href} className="shrink-0">
              <Link href={r.href} aria-current={activa ? "page" : undefined}
                className={`flex min-h-14 items-center border-b-3 px-4.5 text-base font-bold -outline-offset-4 ${
                  activa ? "border-scout text-scout" : "border-transparent text-gris hover:text-scout"}`}>
                {r.nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
