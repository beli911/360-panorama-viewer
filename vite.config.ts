import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Éles domain a SEO meta címkékhez és a sitemaphez.
 * Vercel buildnél:
 * - VERCEL_PROJECT_PRODUCTION_URL: éles domain (pl. saját .com vagy xxx.vercel.app)
 * - VERCEL_URL: az adott deployment URL-je (preview / alias)
 * Ha saját domained van, a canonical és az OG URL ez alapján lesz helyes.
 */
function resolveSiteUrl(): string {
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
    .replace(/\/$/, "");
  if (production) {
    return production.startsWith("http")
      ? production
      : `https://${production}`;
  }

  const vercel = process.env.VERCEL_URL;
  if (vercel) {
    const trimmed = vercel.replace(/^https?:\/\//, "").replace(/\/$/, "");
    return `https://${trimmed}`;
  }

  const manual = process.env.VITE_SITE_URL?.trim().replace(/\/$/, "");
  return manual ?? "";
}

function seoExtras(siteUrl: string): string {
  if (!siteUrl) return "";
  const ogImage = `${siteUrl}/favicon.svg`;
  return `
    <link rel="canonical" href="${siteUrl}/" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${siteUrl}/" />
    <meta property="og:title" content="360 Panoráma Viewer — equirectangular panoráma böngészőben" />
    <meta property="og:description" content="Ingyenes 360° panoráma megtekintő: húzd be a DJI / equirectangular JPEG-et, forgasd és nagyítsd. Nincs feltöltés, minden kliens oldalon fut." />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:image:alt" content="360° panoráma megtekintő ikon" />
    <meta property="og:locale" content="hu_HU" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="360 Panoráma Viewer" />
    <meta name="twitter:description" content="Equirectangular 360° drónpanoráma megtekintő böngészőben — drag &amp; drop, nincs szerver." />
    <meta name="twitter:image" content="${ogImage}" />
    <script type="application/ld+json">
${JSON.stringify(
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "360 Panoráma Viewer",
    alternateName: ["360 Panorama Viewer", "Equirectangular panorama viewer"],
    description:
      "Ingyenes webes 360 fokos panoráma megtekintő equirectangular (2:1) képekhez. Drag-and-drop, DJI Mavic kompatibilis, kliens oldali megjelenítés.",
    url: `${siteUrl}/`,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript. Modern böngésző WebGL-lel.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    inLanguage: ["hu", "en"],
    keywords:
      "360 panorama, equirectangular, sphere viewer, DJI panorama, photo sphere, panorámakép",
  },
  null,
  2,
)}
    </script>`;
}

function writeSeoFilesPlugin(siteUrl: string): Plugin {
  return {
    name: "write-seo-files",
    closeBundle() {
      const outDir = path.resolve(__dirname, "dist");
      const robots = [
        "User-agent: *",
        "Allow: /",
        "",
        siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml` : "",
      ]
        .filter(Boolean)
        .join("\n");
      fs.writeFileSync(path.join(outDir, "robots.txt"), robots + "\n", "utf8");

      if (siteUrl) {
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
        fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemap, "utf8");
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "inject-seo-head",
      transformIndexHtml(html) {
        const siteUrl = resolveSiteUrl();
        return html.replace("%SEO_EXTRAS%", seoExtras(siteUrl));
      },
    },
    writeSeoFilesPlugin(resolveSiteUrl()),
  ],
});
