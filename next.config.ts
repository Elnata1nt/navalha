import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Protótipo de usabilidade: todo o estado vive no cliente, em memória.
  // A validação de navegação instantânea do Cache Components não se aplica
  // a telas que só existem depois da hidratação, então fica desligada.
  cacheComponents: false,
  partialPrefetching: false,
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
