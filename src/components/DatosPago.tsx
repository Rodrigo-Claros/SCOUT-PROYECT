import type { Organizacion } from "@/types";

export default function DatosPago({ pagos }: { pagos: Organizacion["pagos"] }) {
  const filas: [string, string][] = [
    ["Banco", pagos.banco],
    ["Tipo de cuenta", pagos.tipoCuenta],
    ["Número de cuenta", pagos.numeroCuenta],
    ["Titular", pagos.titular],
  ];
  return (
    <dl className="grid gap-px overflow-hidden rounded-lg border border-borde bg-borde sm:grid-cols-2">
      {filas.map(([t, v]) => (
        <div key={t} className="bg-white p-5">
          <dt className="text-[0.9375rem] text-gris">{t}</dt>
          <dd className={`mt-0.5 font-bold ${t === "Número de cuenta" ? "font-titulo text-2xl tracking-wide text-scout" : ""}`}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
