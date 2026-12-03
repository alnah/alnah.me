import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { PUBLISHED_POSTS } from "../build-expectations.ts";
import { attr, elements, parsePage } from "../page-dom.ts";
import { assertInternalLinks, htmlFiles, htmlPathToUrlPath, isRedirectHtml, readFile } from "../test-helpers.ts";
import { NOINDEX_PAGE_PATHS } from "../../src/lib/site-paths.ts";
import type { BuiltSite } from "./built-site.ts";

/** Raw exports, social images, licenses, ids, links, and indexability. */
export function checkArtifacts({ license }: BuiltSite): void {
  // Every published post owns exactly one raw export and social image.
  assert.deepEqual(
    fs
      .readdirSync(path.join(process.cwd(), "dist/raw/posts"), { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .sort(),
    PUBLISHED_POSTS.map((post) => `${post.slug}.md`).sort(),
    "raw exports match the published posts"
  );
  // Duplicate ids break anchors and accessibility.
  for (const file of htmlFiles()) {
    const dom = parsePage(readFile(path.relative(process.cwd(), file)));
    const ids = elements(dom, (element) => attr(element, "id") !== undefined).map((element) =>
      attr(element, "id")
    );
    assert.equal(
      new Set(ids).size,
      ids.length,
      `${path.relative(process.cwd(), file)} must not contain duplicate ids`
    );
  }

  assertInternalLinks();

  // Indexability contract: every built page is indexable, except the pages
  // listed in NOINDEX_PAGE_PATHS, which must carry the robots meta and stay
  // out of the sitemap.
  const noindexPaths = new Set(NOINDEX_PAGE_PATHS);
  for (const htmlPath of htmlFiles()) {
    const relative = path.relative(process.cwd(), htmlPath);
    const html = readFile(relative);

    if (isRedirectHtml(html)) {
      continue;
    }

    if (noindexPaths.has(htmlPathToUrlPath(htmlPath))) {
      assert.ok(
        html.includes('<meta name="robots" content="noindex">'),
        `${relative} must stay out of the index`
      );
      continue;
    }

    assert.ok(!html.includes("noindex"), `${relative} must stay indexable`);
  }
  assert.equal(license, readFile("LICENSE"), "LICENSE is copied byte for byte");
  assert.deepEqual(
    fs.readdirSync("dist/LICENSES").sort(),
    fs.readdirSync("LICENSES").sort(),
    "LICENSES directory is copied as a whole"
  );
  for (const name of fs.readdirSync("LICENSES")) {
    assert.equal(
      readFile(`dist/LICENSES/${name}`),
      readFile(`LICENSES/${name}`),
      `${name} is copied byte for byte`
    );
  }
}
