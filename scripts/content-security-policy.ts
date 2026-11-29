export type CspDirective = "script-src" | "form-action";

function directivePattern(directive: string) {
  return new RegExp(`${directive}(?![\\w-])([^;]*);`);
}

/**
 * Source tokens of `directive` in one CSP header line, without the directive
 * name and the trailing semicolon. Reading is unconstrained; only writing is
 * limited to the directives the build owns. Returns `undefined` when the
 * directive is absent, so callers can tell "missing" from "empty".
 */
export function directiveSources(cspLine: string, directive: string) {
  const match = directivePattern(directive).exec(cspLine);

  if (!match) {
    return undefined;
  }

  return (match[1] ?? "").trim().split(/\s+/).filter(Boolean);
}

/** Rewrites one directive; throws when absent, so a silent no-op cannot ship. */
function rewriteDirective(
  cspLine: string,
  directive: CspDirective,
  rewrite: (declared: string[]) => string[]
) {
  const pattern = directivePattern(directive);

  if (!pattern.test(cspLine)) {
    throw new Error(`CSP line has no ${directive} directive`);
  }

  return cspLine.replace(pattern, (_match, existing: string) => {
    const declared = existing.trim().split(/\s+/).filter(Boolean);

    return `${directive} ${rewrite(declared).join(" ")};`;
  });
}

/** Inline script hashes are the one script source the build owns; the rest is template content. */
export function isInlineScriptHashSource(source: string) {
  return source.startsWith("'sha256-");
}

/** Replaces every source of `directive`, so a stale provider cannot survive. */
export function withSources(
  cspLine: string,
  directive: CspDirective,
  sources: readonly string[]
) {
  return rewriteDirective(cspLine, directive, () => [...sources]);
}

/**
 * Replaces the sources the build owns, as identified by `isGenerated`, with
 * `generated`, right after `'self'`. Static template sources keep their order
 * and position, so stale generated values cannot accumulate and repeated
 * builds converge on one line. Throws when the directive is absent.
 */
export function withGeneratedSources(
  cspLine: string,
  directive: CspDirective,
  generated: readonly string[],
  isGenerated: (source: string) => boolean
) {
  return rewriteDirective(cspLine, directive, (declared) => {
    const kept = declared.filter((source) => !isGenerated(source));
    const selfIndex = kept.indexOf("'self'");
    kept.splice(selfIndex >= 0 ? selfIndex + 1 : kept.length, 0, ...generated);

    return kept;
  });
}
