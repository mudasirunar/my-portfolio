import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "../public");
const sitemapPath = path.join(publicDir, "sitemap.xml");

// Automatically set to the exact deploy timestamp in W3C ISO 8601 format (YYYY-MM-DDTHH:MM:SSZ)
const lastMod = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://mudasir.tech/</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;

fs.writeFileSync(sitemapPath, sitemapContent, "utf8");
console.log(`[sitemap] Automatically updated sitemap.xml with lastmod: ${lastMod}`);
