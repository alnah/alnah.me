import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SITE } from "../../src/config/site.ts";
import { absoluteUrl } from "../build-expectations.ts";
import { directiveSources } from "../content-security-policy.ts";
import { formActions, parsePage } from "../page-dom.ts";
import { assertIncludes, distDir, headerSection, htmlFiles } from "../test-helpers.ts";
import type { BuiltSite } from "./built-site.ts";

/**
 * A cross-origin form action missing from `form-action` is blocked by the
 * browser at submit time, silently. The check runs over the built pages so a
 * new form or a new provider cannot ship a dead form.
 */
function assertFormActionsAllowed(cspLine: string) {
  const declared = directiveSources(cspLine, "form-action");
  assert.ok(declared, "_headers CSP should declare form-action");

  const selfOrigin = new URL(SITE.siteUrl).origin;
  const allowed = new Set(
    declared.map((source) => (source === "'self'" ? selfOrigin : source))
  );

  for (const file of htmlFiles()) {
    const doc = parsePage(fs.readFileSync(file, "utf8"));

    for (const action of formActions(doc)) {
      const origin = new URL(action, SITE.siteUrl).origin;

      assert.ok(
        allowed.has(origin),
        `${path.relative(distDir, file)}: form action ${origin} is not allowed by CSP form-action (${[...allowed].join(" ")})`
      );
    }
  }
}

/** Security headers, CSP hashes, and the robots policy. */
export function checkSecurityHeaders({ headers, robots, inlineScriptHashes, cspLine }: BuiltSite): void {
  assertIncludes(headers, "Content-Security-Policy:", "_headers CSP");
  assert.ok(cspLine, "_headers should include a CSP line");
  assertFormActionsAllowed(cspLine);
  assert.ok(
    !/script-src[^;]*'unsafe-inline'/.test(cspLine),
    "_headers should not allow unsafe-inline in script-src"
  );
  // The Altcha widget solves its challenge in a blob worker. Without an
  // explicit worker-src, script-src is the fallback and the worker dies
  // silently, so the signup form stops working with no visible error.
  const workerSources = directiveSources(cspLine, "worker-src");
  assert.ok(workerSources, "_headers CSP should declare worker-src");
  assertIncludes(workerSources.join(" "), "'self'", "_headers CSP worker-src self");
  assertIncludes(workerSources.join(" "), "blob:", "_headers CSP worker-src blob");
  for (const hash of inlineScriptHashes) {
    assertIncludes(headers, hash, `_headers CSP hash ${hash}`);
  }
  assertIncludes(headers, "Referrer-Policy: strict-origin-when-cross-origin", "_headers referrer policy");
  assertIncludes(headers, "X-Content-Type-Options: nosniff", "_headers nosniff");
  assertIncludes(headers, "Permissions-Policy:", "_headers permissions policy");
  assertIncludes(headers, "Strict-Transport-Security:", "_headers HSTS");
  assertIncludes(headers, "X-Frame-Options: DENY", "_headers frame deny");
  assertIncludes(headers, "Cross-Origin-Resource-Policy: same-origin", "_headers CORP");
  assertIncludes(
    headerSection(headers, "/*"),
    "Cache-Control: public, max-age=0, must-revalidate",
    "_headers html cache policy"
  );
  assertIncludes(
    headerSection(headers, "/rss.xml"),
    "X-Robots-Tag: noindex",
    "_headers rss noindex"
  );
  assertIncludes(
    headerSection(headers, "/index.json"),
    "X-Robots-Tag: noindex",
    "_headers search index noindex"
  );
  assertIncludes(
    headerSection(headers, "/raw/posts/*"),
    "X-Robots-Tag: noindex",
    "_headers raw posts noindex"
  );
  assertIncludes(headerSection(headers, "/raw/posts/:slug.md"), 'Link: </articles/:slug/>; rel="canonical"', "_headers raw canonical link");
  assertIncludes(robots, `Sitemap: ${absoluteUrl("/sitemap-index.xml")}`, "robots sitemap");
  assertIncludes(robots, "Disallow: /cdn-cgi/", "robots cdn-cgi disallow");
}
