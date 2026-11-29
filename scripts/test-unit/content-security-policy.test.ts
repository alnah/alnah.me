import assert from "node:assert/strict";
import test from "node:test";
import {
  directiveSources,
  isInlineScriptHashSource,
  withGeneratedSources,
  withSources
} from "../content-security-policy.ts";

const LINE =
  "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; form-action 'self'; frame-ancestors 'none';";

test("directiveSources returns the declared sources", () => {
  assert.equal(directiveSources(LINE, "form-action")?.join(" "), "'self'");
  assert.equal(
    directiveSources(LINE, "script-src")?.join(" "),
    "'self' https://static.cloudflareinsights.com"
  );
});

test("directiveSources returns undefined for an absent directive", () => {
  assert.equal(directiveSources("default-src 'self';", "form-action"), undefined);
});

test("withGeneratedSources inserts after 'self' and keeps template sources", () => {
  const next = withGeneratedSources(LINE, "script-src", ["'sha256-abc'"], isInlineScriptHashSource);

  assert.equal(
    directiveSources(next, "script-src")?.join(" "),
    "'self' 'sha256-abc' https://static.cloudflareinsights.com"
  );
});

test("withGeneratedSources is idempotent", () => {
  const once = withGeneratedSources(LINE, "script-src", ["'sha256-abc'"], isInlineScriptHashSource);

  assert.equal(
    withGeneratedSources(once, "script-src", ["'sha256-abc'"], isInlineScriptHashSource),
    once
  );
});

test("withGeneratedSources drops stale generated sources", () => {
  const once = withGeneratedSources(LINE, "script-src", ["'sha256-old'"], isInlineScriptHashSource);
  const twice = withGeneratedSources(once, "script-src", ["'sha256-new'"], isInlineScriptHashSource);

  assert.deepEqual(directiveSources(twice, "script-src"), [
    "'self'",
    "'sha256-new'",
    "https://static.cloudflareinsights.com"
  ]);
});

test("withSources replaces the whole directive", () => {
  const next = withSources(LINE, "form-action", ["'self'", "https://list.alnah.me"]);

  assert.deepEqual(directiveSources(next, "form-action"), [
    "'self'",
    "https://list.alnah.me"
  ]);
});

test("withSources drops a stale provider origin", () => {
  const buttondown = withSources(LINE, "form-action", [
    "'self'",
    "https://buttondown.com"
  ]);
  const listmonk = withSources(buttondown, "form-action", ["'self'", "https://list.alnah.me"]);

  assert.deepEqual(directiveSources(listmonk, "form-action"), [
    "'self'",
    "https://list.alnah.me"
  ]);
});

test("rewriting one directive leaves the others untouched", () => {
  const next = withSources(LINE, "form-action", ["'self'", "https://buttondown.com"]);

  assert.equal(directiveSources(next, "frame-ancestors")?.join(" "), "'none'");
  assert.equal(
    directiveSources(next, "script-src")?.join(" "),
    "'self' https://static.cloudflareinsights.com"
  );
});

test("a missing directive throws instead of silently passing", () => {
  assert.throws(
    () => withGeneratedSources("default-src 'self';", "script-src", [], isInlineScriptHashSource),
    /no script-src directive/
  );
  assert.throws(
    () => withSources("default-src 'self';", "form-action", ["'self'"]),
    /no form-action directive/
  );
});
