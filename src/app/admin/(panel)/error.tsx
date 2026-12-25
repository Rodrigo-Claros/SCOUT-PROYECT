"use client";

import { Aviso } from "@/components/admin/ui";

export default function ErrorPanel({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="grid max-w-2xl gap-5">
      <Aviso tono="error" titulo="Algo salió mal al cargar esta sección">
        Puede ser un problema de conexión con la base de datos. Si sigue pasando, avisa al administrador nacional.
      </Aviso>
      <div><button type="button" onClick={reset} className="btn btn-principal">Volver a intentar</button></div>
    </div>
  );
}
