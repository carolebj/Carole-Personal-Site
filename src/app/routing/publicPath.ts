export type PublicLanguage = "fr" | "en";

const siteHosts = new Set(["carolebj.com", "www.carolebj.com", "preview.carolebj.com"]);

/** Classify CMS links by destination, never by their visible label or a substring. */
export function siteDestination(input?: string, origin?: string) {
  const href = input?.trim();
  if (!href || /[\\\u0000-\u001f\u007f]/.test(href)) return null;
  if (/^(?:mailto:|tel:|#|\?)/i.test(href)) return { kind: "native", href } as const;
  if (!/^(?:https?:\/\/|\/)/i.test(href)) return null;
  let url: URL;
  try { url = new URL(href, "https://www.carolebj.com"); } catch { return null; }
  if (url.username || url.password) return null;
  if (!siteHosts.has(url.hostname) && url.origin !== origin) {
    return { kind: "external", href: url.href } as const;
  }
  // Don't let a path starting with // turn back into a third-party URL.
  const path = url.pathname.replace(/^\/+/, "/");
  const kind = /^\/(?:en\/)?(?:about|cv|contact|blog|services|realisations|carnet)(?:\/|$)|^\/(?:en)?$/.test(path)
    && !/\/[^/]*\.[^/]+$/.test(path) ? "page" : "native";
  return { kind, href: path + url.search + url.hash } as const;
}

export function languageAt(path: string): PublicLanguage {
  return /^\/en(?:[/?#]|$)/.test(path) ? "en" : "fr";
}

/** The original unprefixed URLs stay canonical for French. */
export function routePath(path: string): string {
  return languageAt(path) === "en" ? path.slice(3) || "/" : path;
}

export function publicPath(path: string, lang: PublicLanguage) {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const split = path.search(/[?#]/);
  const route = routePath(split === -1 ? path : path.slice(0, split));
  const suffix = split === -1 ? "" : path.slice(split);
  return (lang === "en" ? "/en" + (route === "/" ? "" : route) : route) + suffix;
}
