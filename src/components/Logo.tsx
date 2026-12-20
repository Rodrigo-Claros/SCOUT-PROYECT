import Image from "next/image";

// Emblema de la Marca Scout Nacional (2022), tomado del Manual del Uniforme.
export function Emblema({ className = "size-12" }: { className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-white ${className}`}>
      <Image src="/emblema.png" width={182} height={198} alt="" className="h-[68%] w-auto" />
    </span>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-3">
      <Emblema className="size-10 xl:size-12" />
      <span className="font-titulo text-base font-extrabold leading-[1.05] font-stretch-[112%] xl:text-lg">
        Scouts de<br />El Salvador
      </span>
    </span>
  );
}
