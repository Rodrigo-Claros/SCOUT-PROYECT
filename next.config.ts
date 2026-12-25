import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    // Contenido del panel en el sitio público: el panel lo invalida al publicar (updateTag) y,
    // por si acaso, se renueva cada 5 minutos (así salen las publicaciones programadas).
    contenido: { stale: 300, revalidate: 300, expire: 86400 },
  },
  experimental: {
    // Las fotos llegan de a una y ya reducidas por el navegador (ver SubirFotos.tsx).
    serverActions: { bodySizeLimit: "6mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
