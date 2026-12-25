import type { Metadata } from "next";
import FormularioCuenta from "@/components/admin/FormularioCuenta";
import { CabeceraPanel, EtiquetaRol, Panel } from "@/components/admin/ui";
import { DATOS_ROL } from "@/lib/admin/permisos";
import { exigirModulo } from "@/lib/admin/sesion";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function PaginaCuenta() {
  const { perfil } = await exigirModulo("cuenta");
  return (
    <div className="grid gap-7">
      <CabeceraPanel titulo="Mi cuenta" bajada="Tus datos los edita el administrador nacional. Tu contraseña solo la conoces tú." />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel titulo="Tus datos" id="datos">
          <dl className="grid gap-3">
            {[["Nombre", perfil.nombre], ["Correo", perfil.correo], ["Cargo", perfil.cargo ?? "Sin cargo registrado"],
              ["Rama u organización", perfil.espacio?.nombre ?? perfil.espacio_id]].map(([t, d]) => (
              <div key={t}>
                <dt className="text-[0.9375rem] font-bold text-gris">{t}</dt>
                <dd className="break-words text-scout-oscuro">{d}</dd>
              </div>
            ))}
            <div>
              <dt className="text-[0.9375rem] font-bold text-gris">Rol</dt>
              <dd className="mt-1"><EtiquetaRol rol={perfil.rol} /></dd>
              <dd className="mt-1 text-[0.9375rem] text-gris">{DATOS_ROL[perfil.rol].descripcion}</dd>
            </div>
          </dl>
        </Panel>
        <Panel titulo="Cambiar contraseña" id="contrasena"><FormularioCuenta /></Panel>
      </div>
    </div>
  );
}
