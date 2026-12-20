import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Folio — Private Notes & Digital Diary",
    short_name: "Folio",
    description: "A calm, private space for your notes and digital diaries.",
    start_url: "/dashboard",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F8F9FB",
    theme_color: "#5B67E8",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "192x192 512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
