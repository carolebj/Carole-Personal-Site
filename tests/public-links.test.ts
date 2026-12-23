import assert from "node:assert/strict";
import test from "node:test";
import { publicPath, siteDestination } from "../src/app/routing/publicPath.ts";

test("outbound sources are identified by URL, not by a list of social networks", () => {
  for (const href of [
    "https://www.instagram.com/p/abc/?img_index=1#photo", "https://fr.linkedin.com/posts/example",
    "//www.behance.net/gallery/123", "http://source.example/article", "https://www.carolebj.com.example/blog",
    "https://example.org/?url=https://carolebj.com", "https://wa.me/123", "HTTPS://EXAMPLE.ORG",
  ]) {
    const link = siteDestination(href);
    assert.equal(link?.kind, "external", href);
    assert.match(link!.href, /^https?:\/\//);
  }
});

test("absolute Carole links stay on the current version and preserve the language, query and fragment", () => {
  for (const host of ["carolebj.com", "www.carolebj.com", "preview.carolebj.com", "localhost:5100"]) {
    const link = siteDestination("https://" + host + "/blog/test?from=cv#photo", "https://localhost:5100");
    assert.equal(link?.kind, "page");
    assert.equal(publicPath(link!.href, "en"), "/en/blog/test?from=cv#photo");
  }
  assert.equal(siteDestination("https://carolebj.com//example.net")?.href, "/example.net");
  assert.equal(siteDestination("/services/identite-visuelle")?.kind, "page");
  assert.equal(siteDestination("/#services")?.kind, "page");
});

test("mail, telephone, anchors and local files use native navigation; invalid links do not navigate", () => {
  for (const href of ["mailto:contact@example.org", "tel:+2290100000000", "#section-1", "?page=2", "/assets/image.webp", "/cv-fr.pdf"]) {
    assert.deepEqual(siteDestination(href), { kind: "native", href });
  }
  for (const href of [undefined, " ", "javascript:alert(1)", "data:text/html,alert(1)", "https://a:b@site.com", "https://", "/\\other.com", "ht\ntps://example.org"]) {
    assert.equal(siteDestination(href), null, href);
  }
});
