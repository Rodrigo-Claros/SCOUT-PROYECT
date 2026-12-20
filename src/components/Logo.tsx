// Marca provisional del prototipo (no es el logotipo oficial).
export default function Logo({ nombre, claro = false }: { nombre: string; claro?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill={claro ? "#ffffff" : "#4b12a3"} />
        <path
          d="M20 6l3.2 9.8H33l-7.9 5.8 3 9.4L20 25.2 11.9 31l3-9.4L7 15.8h9.8z"
          fill={claro ? "#4b12a3" : "#ffffff"}
        />
      </svg>
      <span className={`font-titulo text-[0.95rem] font-extrabold leading-tight ${claro ? "text-white" : "text-scout"}`}>
        {nombre}
      </span>
    </span>
  );
}
