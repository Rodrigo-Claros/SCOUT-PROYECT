"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from "react-leaflet";
import type { Departamento } from "@/types";

export interface PuntoDepartamento {
  departamento: Departamento;
  grupos: { numero: number; nombre: string | null }[];
}

// Los grupos aún no tienen coordenadas propias: se agrupan en el centro de
// su departamento. El tamaño del círculo depende de cuántos grupos hay.
export default function MapaGrupos({ puntos, seleccionado, alElegir }:
  { puntos: PuntoDepartamento[]; seleccionado: string; alElegir: (id: string) => void }) {
  return (
    <MapContainer center={[13.75, -88.9]} zoom={8} scrollWheelZoom={false}
      className="h-80 w-full rounded-lg sm:h-[26rem]" aria-label="Mapa de grupos por departamento">
      <TileLayer
        attribution='&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {puntos.map(({ departamento: d, grupos }) => {
        const activo = seleccionado === d.id;
        return (
          <CircleMarker key={d.id} center={[d.centro.lat, d.centro.lng]}
            radius={10 + Math.sqrt(grupos.length) * 5}
            pathOptions={{ color: "#ffffff", weight: activo ? 4 : 2, fillColor: activo ? "#2e0b63" : "#7652a8", fillOpacity: 0.9 }}
            eventHandlers={{ click: () => alElegir(d.id) }}>
            <Tooltip direction="top" offset={[0, -8]}>
              {d.nombre}: {grupos.length} {grupos.length === 1 ? "grupo" : "grupos"}
            </Tooltip>
            <Popup>
              <strong>{d.nombre}</strong>
              <br />
              {grupos.map((g) => `${g.numero}${g.nombre ? ` ${g.nombre}` : ""}`).join(" · ")}
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
