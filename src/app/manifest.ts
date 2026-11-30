import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Pensu Exacto",
    short_name: "Pensu Exacto",
    description: "Serviços de calibração, metrologia e manutenção de instrumentos.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#ffffff",
    theme_color: "#036ef2",
    categories: ["business", "productivity"],
    icons: [
      {
        src: "/pwa-icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/pwa-icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
      {
        src: "/images/logo.png",
        sizes: "77x78",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
