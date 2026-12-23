import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

// Vite packages the same React components and styles as the browser, without
// shipping the server bundle as a public asset. Only the code/template are cached.
const directory = join(process.cwd(), "output", "public-render");
const requireSite = createRequire(import.meta.url);

export default async function publicDocument(req, res) {
  const respond = (code, body, type = "text/html") => {
    res.statusCode = code;
    res.setHeader("Content-Type", type + "; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    if (code === 404) res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.end(req.method === "HEAD" ? undefined : body);
  };
  if (!["GET", "HEAD"].includes(req.method)) {
    res.setHeader("Allow", "GET, HEAD");
    return respond(405, "Method not allowed", "text/plain");
  }
  // Prefer the original URL where available. Ordinary pagination or tracking
  // parameters must never change the document returned for this path.
  const original = req.url?.split("?")[0];
  const path = original && !original.startsWith("/api/") ? original : req.query?.__ctPath;
  if (typeof path !== "string" || !/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+){0,2}|sitemap\.xml|llms\.txt)?$/.test(path)
      || path.length > 240) return respond(404, "Not found", "text/plain");
  try {
    const renderer = requireSite(join(directory, "render.cjs"));
    const canonical = renderer.canonicalServicePath(path);
    if (canonical) {
      res.setHeader("Location", canonical);
      return respond(308, "");
    }
    const snapshot = await renderer.readPublished(
      process.env.VITE_SUPABASE_URL,
      process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY,
    );
    if (!snapshot.siteSettings.length) throw new Error("No published site settings");
    const inventory = renderer.publicInventory(snapshot);
    if (path === "/sitemap.xml") return respond(200, renderer.sitemap(inventory), "application/xml");
    if (path === "/llms.txt") return respond(200, renderer.readingGuide(inventory, snapshot), "text/plain");

    const active = inventory.some(item => item.path === path);
    if (!active) {
      const other = path.startsWith("/en/") ? path.slice(3) : "/en" + path;
      if (inventory.some(item => item.path === other)) {
        res.setHeader("Location", other);
        return respond(307, "");
      }
    }
    const template = await readFile(join(directory, "template.html"), "utf8");
    const { html, meta } = await renderer.renderDocument(template, path, snapshot, inventory);
    if (active === meta.robots.includes("noindex")) throw new Error("Publication mismatch");
    res.setHeader("Content-Language", meta.lang);
    return respond(active ? 200 : 404, html);
  } catch {
    // Don't cache an outage or tell crawlers that an existing page was removed.
    res.setHeader("Retry-After", "60");
    return respond(503, path.startsWith("/en/") ? "Temporarily unavailable. Please try again."
      : "Contenu momentanément indisponible. Veuillez réessayer.", "text/plain");
  }
}
