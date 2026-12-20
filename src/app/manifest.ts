import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Navalha — gestão para barbearias",
    short_name: "Navalha",
    description:
      "Agenda, pagamentos e Clube de Assinaturas da sua barbearia no bolso.",
    id: "/app",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#121212",
    theme_color: "#121212",
    lang: "pt-BR",
    dir: "ltr",
    categories: ["lifestyle", "productivity", "business"],
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Agendar horário", url: "/app/agendar" },
      { name: "Minha assinatura", url: "/app/assinatura" },
      { name: "Painel da barbearia", url: "/painel" },
    ],
  };
}
