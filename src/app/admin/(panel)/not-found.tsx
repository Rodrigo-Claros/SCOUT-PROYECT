import Link from "next/link";
import { EstadoVacio } from "@/components/admin/ui";

export default function NoEncontrado() {
  return (
    <EstadoVacio titulo="No se encontró lo que buscabas" icono="buscar">
      Puede que la cuenta o la página ya no exista. <Link href="/admin" className="enlace">Volver al panel</Link>
    </EstadoVacio>
  );
}
