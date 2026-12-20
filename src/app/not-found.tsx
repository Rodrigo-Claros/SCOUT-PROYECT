import Link from "next/link";

export default function NoEncontrada() {
  return (
    <section className="contenedor py-20 text-center">
      <p className="font-titulo text-6xl font-extrabold text-scout">404</p>
      <h1 className="mt-3 text-3xl font-extrabold">Parece que te saliste del sendero</h1>
      <p className="mx-auto mt-3 max-w-md text-lg text-gris">No encontramos esta página. Vuelve al inicio o busca un grupo cerca de ti.</p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/" className="btn bg-scout text-white hover:bg-scout-oscuro">Volver al inicio</Link>
        <Link href="/grupos" className="btn border-2 border-scout text-scout hover:bg-scout-claro">Busca tu grupo</Link>
      </div>
    </section>
  );
}
