import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Aviso } from "@/components/admin/ui";
import { FormularioConfirmar } from "@/components/admin/FormulariosAcceso";
import { esquemaConfirmar } from "@/lib/admin/validacion";
import TituloAcceso from "../TituloAcceso";

export const metadata: Metadata = { title: "Confirmar acceso" };

async function Contenido({ searchParams }: { searchParams: PageProps<"/admin/confirmar">["searchParams"] }) {
  const r = esquemaConfirmar.safeParse(await searchParams);
  if (!r.success) {
    return (
      <div className="grid gap-5">
        <Aviso tono="error">El enlace está incompleto o no es válido. Pide uno nuevo.</Aviso>
        <Link href="/admin/recuperar" className="btn btn-secundario">Pedir un enlace nuevo</Link>
      </div>
    );
  }
  return <FormularioConfirmar tokenHash={r.data.token_hash} tipo={r.data.type} />;
}

export default function PaginaConfirmar({ searchParams }: PageProps<"/admin/confirmar">) {
  return (
    <>
      <TituloAcceso titulo="Confirma tu acceso" bajada="Pulsa «Continuar» para verificar el enlace y elegir tu contraseña." />
      <Suspense><Contenido searchParams={searchParams} /></Suspense>
    </>
  );
}
