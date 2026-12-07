import assert from "node:assert/strict";
import test from "node:test";
import { buildAliasRedirects, buildRawAliasRedirects } from "../../src/lib/post-files.ts";
import {
  buildLegacyRedirectLines,
  dedupeRedirects,
  legacyRedirectTargets
} from "../../src/lib/legacy-redirects.ts";
import { normalizeAlias } from "../../src/lib/aliases.ts";

/** Alias redirects and the raw export redirects derived from them. */
test('redirects: aliases and legacy paths', () => {
  assert.deepEqual(
    buildLegacyRedirectLines([]).filter((line) => line.startsWith("/categories/outils ")),
    ["/categories/outils /categories/ 301"],
    "a retired category alias falls back to the index while the category is empty"
  );
  assert.deepEqual(
    buildLegacyRedirectLines(["outiller"]).filter((line) =>
      line.startsWith("/categories/outils ")
    ),
    ["/categories/outils /categories/outiller/ 301"],
    "the retired alias reaches the archive once the category is populated"
  );
  assert.ok(
    buildLegacyRedirectLines().includes("/sitemap.xml /sitemap-index.xml 301"),
    "the conventional sitemap path redirects to the index"
  );
  assert.deepEqual(
    dedupeRedirects([
      ["/about", "/a-propos/"],
      ["/about/", "/a-propos/"],
      ["/posts", "/articles/"],
      ["/posts/", "/articles/"]
    ]),
    [
      ["/about", "/a-propos/"],
      ["/posts", "/articles/"]
    ],
    "Astro gets one spelling per route"
  );
  const dedupedLegacy = dedupeRedirects(legacyRedirectTargets(["outiller"]));
  assert.equal(
    new Set(dedupedLegacy.map(([from]) => from.replace(/\/+$/, ""))).size,
    dedupedLegacy.length,
    "Astro legacy redirects have one spelling per route"
  );
  assert.ok(
    dedupedLegacy.some(([from]) => from === "/categories/outils"),
    "the slashless legacy spelling is kept"
  );
  assert.deepEqual(
    buildLegacyRedirectLines().filter((line) => line.startsWith("/security.txt ")),
    ["/security.txt /.well-known/security.txt 301"],
    "the legacy root security.txt path reaches the well-known file"
  );
  assert.deepEqual(
    dedupeRedirects(
      legacyRedirectTargets().filter(([from]) => from.startsWith("/security.txt"))
    ),
    [["/security.txt", "/.well-known/security.txt"]],
    "Astro gets one spelling for the security.txt alias"
  );
  assert.ok(
    buildLegacyRedirectLines().includes("/about /a-propos/ 301") &&
      buildLegacyRedirectLines().includes("/about/ /a-propos/ 301"),
    "Cloudflare still receives both legacy spellings"
  );
  assert.equal(normalizeAlias("reuse-notes"), "/reuse-notes/", "alias normalization adds slashes");
  assert.throws(() => normalizeAlias("../bad"), /Invalid alias path/, "parent traversal is rejected");
  assert.throws(() => normalizeAlias("/bad path"), /Invalid alias path/, "spaces are rejected");
  assert.deepEqual(
    buildAliasRedirects([{ slug: "a", aliases: ["old-a"] }]),
    [["/old-a/", "/articles/a/"]],
    "alias maps to the canonical post path"
  );
  assert.deepEqual(
    buildAliasRedirects([{ slug: "a", aliases: ["/articles/a/"] }]),
    [],
    "alias equal to the canonical path is skipped"
  );
  assert.deepEqual(
    buildAliasRedirects([
      { slug: "b", aliases: ["z-old"] },
      { slug: "a", aliases: ["a-old"] }
    ]),
    [
      ["/a-old/", "/articles/a/"],
      ["/z-old/", "/articles/b/"]
    ],
    "redirects are sorted by alias"
  );
  assert.throws(
    () =>
      buildAliasRedirects([
        { slug: "a", aliases: ["shared"] },
        { slug: "b", aliases: ["shared"] }
      ]),
    /Alias collision/,
    "two posts cannot claim the same alias"
  );
  assert.deepEqual(
    buildRawAliasRedirects([["/articles/old/", "/articles/new/"]]),
    [["/raw/posts/old.md", "/raw/posts/new.md"]],
    "a renamed post redirects its raw export"
  );
  assert.deepEqual(
    buildRawAliasRedirects([["/reuse-notes/", "/articles/a/"]]),
    [],
    "non-article aliases create no raw redirect"
  );
  assert.deepEqual(
    buildRawAliasRedirects([["/articles/a/", "/articles/a/"]]),
    [],
    "a self alias creates no raw redirect"
  );
});
