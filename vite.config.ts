import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";

const content = JSON.parse(fs.readFileSync(path.resolve(__dirname, "src/content.json"), "utf8"));
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Static-hosting helpers: page title/description from the content file, sitemap.xml, 404.html fallback.
function staticSite(): Plugin {
  const routes = ["/", "/about", "/projects", "/gallery", "/skills", "/contact",
    ...content.projects.map((p: { slug: string }) => `/projects/${p.slug}`)];
  return {
    name: "static-site",
    transformIndexHtml(html) {
      return html
        .replace(/%TITLE%/g, esc(content.pages.home.title))
        .replace(/%DESCRIPTION%/g, esc(content.pages.home.description))
        .replace("%SITE_URL%", content.site.url);
    },
    generateBundle() {
      const base = content.site.url.replace(/\/$/, "");
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        routes.map((r) => `  <url><loc>${base}${r}</loc></url>`).join("\n") + `\n</urlset>\n`;
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: xml });
      this.emitFile({ type: "asset", fileName: "robots.txt", source: `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n` });
      this.emitFile({ type: "asset", fileName: ".nojekyll", source: "" });
    },
    closeBundle() {
      // One real HTML file per route with its own title and description, plus 404.html as the SPA fallback.
      const dist = path.resolve(__dirname, "dist");
      const home = fs.readFileSync(path.join(dist, "index.html"), "utf8");
      fs.copyFileSync(path.join(dist, "index.html"), path.join(dist, "404.html"));
      const pageMeta: Record<string, { title: string; description: string }> = {
        "/about": content.pages.about, "/projects": content.pages.projects, "/gallery": content.pages.gallery,
        "/skills": content.pages.skills, "/contact": content.pages.contact,
      };
      for (const p of content.projects as { slug: string; title: string; summary: string }[]) {
        pageMeta[`/projects/${p.slug}`] = { title: `${p.title} | ${content.profile.name}`, description: p.summary };
      }
      const h = content.pages.home;
      for (const [route, m] of Object.entries(pageMeta)) {
        const html = home.split(esc(h.title)).join(esc(m.title)).split(esc(h.description)).join(esc(m.description));
        const dir = path.join(dist, route);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), html);
      }
    },
  };
}

export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss(), staticSite()],
});
