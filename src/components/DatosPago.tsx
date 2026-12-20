import type { Organizacion } from "@/types";

export default function DatosPago({ pagos }: { pagos: Organizacion["pagos"] }) {
  const filas: [string, string][] = [
    ["Banco", pagos.banco],
    ["Tipo de cuenta", pagos.tipoCuenta],
    ["Número de cuenta", pagos.numeroCuenta],
    ["Titular", pagos.titular],
  ];
  return (
    <dl className="grid gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 sm:grid-cols-2">
      {filas.map(([t, v]) => (
        <div key={t} className="bg-white p-4">
          <dt className="text-sm font-semibold text-gris">{t}</dt>
          <dd className={`mt-0.5 font-titulo font-bold ${t === "Número de cuenta" ? "text-xl tracking-wider text-scout" : ""}`}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
