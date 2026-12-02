# AGENTS.md

## Principles

KISS: keep it simple and stupid.
DRY: on behaviors.
WET: on data structures.

## Source of Truth for coding

Explore: always audit the codebase, the documentation, and the relevant stack; respect language idioms before jumping into a task.
Codebase: repository root.
Documentation: `README.md`, `docs/`.
Stack: `~/workspace/repos/`; always explore the stack and third-party repos there.

## Files for coding

LOC: prefer ~500 LOC; refactor/split as needed.
Filename: never use generic names like `tools` or `utils`; never prepend the module name in the filename; always name the file from what it does.

## Symbols for coding

Style: always intention-revealing, single-meaning, stable, and readable; never vague, misleading, or noisy.
Vars: always from data.
Bools: always from state/question.
Functions: always from action.
Classes/Types: always from the thing.
Types: `type` aliases for object shapes; `interface Props` only in Astro components.
Constants: always from the fixed value.
Collections: always in plural.
Events: always name from the event or effect.

## Docstrings for coding

Style: always short, specific, behavior-driven, contract-focused, clear on inputs, outputs, side effects, edge cases, units, and formats.

## Testing for coding

Gate: always keep `make verify` green; never merge while it breaks.
Scope: always test invariants whose failure would be silent (headers, feeds, metadata, links, search index, alias and title contracts).
Avoid: never test what the build, the type checker, or a review already catches.
Order: always remove an invariant structurally (single source of truth, generated artifact) before testing it; always make a violation loud before relying on review.
TDD: always use the Specs -> Red -> Green -> Refactor -> Expand loop for logic-heavy or high-blast-radius work; never force it on static content, layout, or copy.
UI: `make test-ui` runs the Playwright smoke; run it for search, theme, or responsive changes.
Types: `astro check` runs inside `make verify`; always keep it at zero errors.

## Project overview

Repo: static Astro source for `https://alnah.me`.
Site: content-first blog.
Core content: Markdown posts.
Core features: local search, RSS, sitemap, social sharing, raw Markdown exports, and an About page with GitHub activity.
Visuals: already established.
Changes: favor small, testable changes over redesigns.

## Development targets

Command style: prefer the `Makefile` over ad hoc commands.
Node: `.nvmrc` pins the development version; `package.json` `engines` sets the minimum.
Make behavior: `make` tries to load the pinned Node version through `nvm`.

Help: `make help`; show available targets.
Doctor: `make doctor`; verify Node meets the `engines` minimum and npm is available.
Install: `make install`; install dependencies with `npm ci`.
Prepare: `make prepare-static`; generate `_redirects`, raw Markdown exports, and license copies.
Dev: `make dev`; start Astro on localhost.
Dev LAN: `make dev-lan`; start Astro on the LAN.
Build: `make build`; build the site into `dist/`.
Preview: `make preview`; preview the built site on localhost.
Preview LAN: `make preview-lan`.
Check: `make check`.
Astro check: `make astro-check`.
Check CSS: `make check-css`; verify CSS conventions (tokens, breakpoints, no `!important`).
Verify: `make verify`.
Unit: `make test-unit`; pure helper checks without a rebuild.
Domain: `make test-domain`; domain invariant checks without a rebuild.
Build: `make test-build`.
UI: `make test-ui`; Playwright smoke for search, theme, and mobile overflow (needs `make pw-install`).
Clean: `make clean`.

### Playwright targets

Wrapper style: use Make wrappers, not raw Playwright CLI flags.

Install browsers: `make pw-install`; installs Chromium and WebKit (UI smoke plus screenshot helpers).
Shot URL: `make pw-shot PW_URL=http://127.0.0.1:4321/ PW_OUT=/tmp/home.png`; take a screenshot of any URL.
Shot local: `make pw-shot-local PORT=4321 PW_PATH=/about/ PW_DEVICE='iPhone SE' PW_OUT=/tmp/about.png PW_COLOR_SCHEME=dark`; take a local screenshot with optional device emulation.

Variables: `PORT`, `HOST`, `PW_URL`, `PW_PATH`, `PW_OUT`, `PW_DEVICE`, `PW_BROWSER`, `PW_COLOR_SCHEME`, `PW_WAIT_FOR_SELECTOR`, `PW_WAIT_FOR_TIMEOUT`.

## Development workflow reminders

Prepare: if content rendering, search, metadata, or build artifacts change, also run `make prepare-static`.
Visual QA: if visual layout changes, capture desktop, `iPhone SE`, and tablet-sized screenshots.
Diffs: prefer minimal diffs.
Commits: keep atomic and reviewable.
Generated files: never commit `dist/`, `.astro/`, `public/LICENSE.txt`, `public/LICENSES/`, `public/raw/`.
Scratch docs: never commit `docs/_*.md`.

## Architecture

### App structure

Pages: `src/pages/`; route entrypoints.
Layouts: `src/layouts/`; page and post shells.
Components: `src/components/`; reusable UI pieces.
Lib: `src/lib/`; content, SEO, GitHub, search, publication, and build-shared helpers.
Content: `src/content/`; Markdown content collections.
Scripts: `scripts/`; build-time preparation and verification scripts.
Public: `public/`; static assets and generated publish artifacts.

### Important boundaries

Astro app: use `TypeScript`.
Build helpers: use `TypeScript` too; Node runs them directly through native type stripping.
Boundary: keep the split intentional between `src/` and `scripts/`.
Churn: do not move files between the two without clear payoff.
Route paths: `src/lib/site-paths.ts`; canonical URL spelling for generated routes.
Frontmatter schema: `src/lib/content/schema.ts`; shared by Astro collections and build scripts.
Class hooks: `src/lib/dom-hooks.ts`; shared by Markdown plugins, client scripts, and styles.

### Layout model

Base layout: `BaseLayout.astro`; global shell, metadata, theme bootstrap.
Post layout: `PostLayout.astro`; post page chrome, metadata row, post footer.
Site chrome: `Header.astro` and `Footer.astro`; site-wide navigation and bottom bar.

## Post format

Location: `src/content/posts/<slug>/index.md`.
Purpose: patch content fixtures and respect schema contracts when changing build or rendering logic.
Authoring guide: `README.md`.

Required frontmatter:

```md
---
title: "Post Title"
date: 2026-03-01
draft: false
description: "Brief description for feeds and cards."
category: enseigner
tags:
  - tag1
  - tag2
---

# Post Title

Content in Markdown format...
```

Optional fields: `lastmod`, `aliases`, `publishDate`, `expiryDate`, `newsletter`.
Category: required; one of `construire`, `outiller`, `enseigner`, `travailler`, `penser` (`src/lib/content/taxonomy.ts`).
Tags: required; at least one.

Title contract: Markdown must start with a leading `# H1`.
Title contract: `# H1` must match YAML `title`.
Rendering: the site uses the document `H1` as the rendered post title.
Summary: `description` is the feed/card summary.

Legacy mapping:

```md
---
public: yes
tags: [tag1, tag2]
summary: Brief description for feeds
---

# Post Title
```

Mapping: `public: yes` -> `draft: false`.
Mapping: `summary` -> `description`.
Schema rule: do not introduce `public` or `summary` unless `src/lib/content/schema.ts` changes first.

## Build system

Prepare script: `scripts/prepare-static.ts`; validate frontmatter and Markdown title contracts, generate `public/_redirects`, copy `LICENSE` to `public/LICENSE.txt` and copy `LICENSES/`, generate raw reusable Markdown under `public/raw/posts/`.
Build checks: `scripts/test-build.ts` entrypoint, checks under `scripts/test-build/`, expectations from `scripts/build-expectations.ts`.
Verify: `scripts/verify.ts`.

## Deployment

Platform: Cloudflare Pages.
Build command: `make build`.
Build output: `dist/`.
Config: Pages project `alnah-me`; build settings live in the Cloudflare dashboard, not `wrangler.jsonc`.
Analytics token: `PUBLIC_CF_WEB_ANALYTICS_TOKEN`.
Beacon: `src/components/Analytics.astro`.
Redirect rule: configure `www -> apex` in Cloudflare, not in `public/_redirects`.
Reason: Cloudflare's Pages guidance uses Bulk Redirects for cross-host `www` redirects; `public/_redirects` handles in-site paths.
In-site redirects: `public/_redirects` is the edge authority; concrete rules are mirrored in `astro.config.mjs` `redirects` so dev and preview replay them. Splats stay file-based.

## Frontend features

Theme: light, dark, and auto/system theme toggle.
Shortcut: keyboard search shortcut `/`.
Reading time: on post listings and post pages.
Contacts: icon rows in hero and footer.

## Special pages

Home: `/`; hero and recent posts.
Posts: `/articles/`; paginated archive.
Post: `/articles/[slug]/`; single post.
Category index: `/categories/`; category cards.
Category archive: `/categories/[category]/`; posts by category.
Tag: `/etiquettes/[tag]/`; tag archive.
About: `/a-propos/`; GitHub activity.
Privacy: `/confidentialite/`.
Not found: `/404.html`.
RSS: `/rss.xml`.
Robots: `/robots.txt`.
Sitemap: `/sitemap-index.xml`; generated by `@astrojs/sitemap`.
Search index: `/index.json`.

## Content management

Posts: load from `src/content/posts/**`.
Pages: load from `src/content/pages/**`.
Schema: `src/content.config.ts`.
Categories: fixed taxonomy in `src/lib/content/taxonomy.ts`.
Publication: `src/lib/publication.ts`.
Raw exports: generate only for published posts.
Aliases: generate redirects from frontmatter `aliases`.
Site metadata: centralize contact links and site metadata in `src/config/site.ts`.

## Testing and release expectations

Done rule: a change is not done if `make verify` breaks.
CI: GitHub Actions runs the verify suite and the UI smoke on push and pull request.
HTML changes: verify metadata, search behavior, raw Markdown exports, and mobile rendering.
Pipeline: prefer fixing the build/test pipeline over bypassing it.
