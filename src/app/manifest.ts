import type { MetadataRoute } from "next";
import site from "@/site.json";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: site.name, short_name: site.name, description: site.description,
    lang: "pt-BR", start_url: "/", scope: "/", display: "standalone",
    background_color: site.background, theme_color: site.theme,
    icons: [
      { src: "/icons/192.png?v=2", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png?v=2", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: site.navigation.filter(item => item.path !== "/").map(item => ({
      name: item.label, url: item.path,
    })),
  };
}
