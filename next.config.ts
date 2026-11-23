import type { NextConfig } from "next";

const urlSite = process.env.NEXT_PUBLIC_URL_SITE ?? "http://localhost:3000";

const nextConfig: NextConfig = {
  experimental: {
    // Téléversement d'images dans la médiathèque (Server Actions)
    serverActions: { bodySizeLimit: "25mb" },
    proxyClientMaxBodySize: "25mb",
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        // Images de la médiathèque du CMS : même chemin que sur le site public
        { source: "/medias/:fichier", destination: "/api/public/medias/:fichier" },
      ],
      fallback: [
        // Images importées de l'ancien blog, hébergées par le site public : visibles dans l'éditeur
        { source: "/img/blog/:chemin*", destination: `${urlSite}/img/blog/:chemin*` },
      ],
    };
  },
};

export default nextConfig;
