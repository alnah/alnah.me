import fs from "node:fs";
import path from "node:path";
import { NEWSLETTER } from "../src/config/newsletter.ts";
import {
  directiveSources,
  isInlineScriptHashSource,
  withGeneratedSources,
  withSources
} from "./content-security-policy.ts";
import {
  distDir,
  executableInlineScriptHashesFromHtml,
  htmlFiles
} from "./test-helpers.ts";

const headersPath = path.join(distDir, "_headers");

function collectInlineScriptHashes() {
  const hashes = new Set<string>();

  for (const file of htmlFiles()) {
    const html = fs.readFileSync(file, "utf8");

    for (const hash of executableInlineScriptHashesFromHtml(html)) {
      hashes.add(hash);
    }
  }

  return [...hashes].sort();
}

/**
 * Origins the signup form posts to. A cross-origin action missing from
 * `form-action` is blocked by the browser at submit time, so the value comes
 * from the newsletter config instead of being duplicated in the template.
 */
function formActionSources() {
  if (NEWSLETTER.subscribeAction.startsWith("/")) {
    return [];
  }

  return [new URL(NEWSLETTER.subscribeAction).origin];
}

/**
 * `form-action` is replaced, not extended: the newsletter config is the only
 * authority on where the form may post, so a provider swap cannot leave the
 * previous origin authorized. The template therefore has to declare `'self'`
 * alone, and anything else fails loudly instead of being dropped.
 */
function rewriteFormAction(line: string) {
  const declared = directiveSources(line, "form-action");

  if (declared?.join(" ") !== "'self'") {
    throw new Error(
      `_headers form-action must be exactly "'self'" before generation, got: ${declared?.join(" ")}`
    );
  }

  return withSources(line, "form-action", ["'self'", ...formActionSources()]);
}

/**
 * The header template ships without generated sources, so the built output is
 * the single source of truth. Generated sources are re-inserted on every
 * build; the directive helpers keep the rewrite idempotent.
 */
function rewriteCsp(headers: string) {
  const scriptSources = collectInlineScriptHashes().map((hash) => `'${hash}'`);

  return headers
    .split("\n")
    .map((line) => {
      if (!line.includes("Content-Security-Policy:")) {
        return line;
      }

      const withScripts = withGeneratedSources(
        line,
        "script-src",
        scriptSources,
        isInlineScriptHashSource
      );

      return rewriteFormAction(withScripts);
    })
    .join("\n");
}

if (!fs.existsSync(headersPath)) {
  throw new Error("dist/_headers is missing; run the build before generating headers");
}

const headers = fs.readFileSync(headersPath, "utf8");
const nextHeaders = rewriteCsp(headers);

fs.writeFileSync(headersPath, nextHeaders, "utf8");
console.log(`generate-headers: wrote ${path.relative(process.cwd(), headersPath)}`);
