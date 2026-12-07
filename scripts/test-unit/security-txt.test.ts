import assert from "node:assert/strict";
import test from "node:test";
import { SECURITY_TXT_PATH, SECURITY_TXT_URL, buildSecurityTxt } from "../../src/lib/security-txt.ts";

const NOW = new Date("2026-01-31T10:00:00.000Z");

function fields(content: string) {
  return new Map(
    content
      .split("\n")
      .filter((line) => line.trim() && !line.startsWith("#"))
      .map((line) => {
        const separator = line.indexOf(": ");
        assert.notEqual(separator, -1, `malformed line: ${line}`);
        return [line.slice(0, separator), line.slice(separator + 2)] as const;
      })
  );
}

test("security.txt: required fields and no language guesswork", () => {
  const parsed = fields(buildSecurityTxt(NOW));

  assert.equal(parsed.get("Contact"), "mailto:security@alnah.me");
  assert.equal(parsed.get("Canonical"), `https://alnah.me${SECURITY_TXT_PATH}`);
  assert.equal(
    parsed.get("Policy"),
    "https://github.com/alnah/alnah.me/blob/main/SECURITY.md",
    "the policy lives in the public repository"
  );
  assert.equal(parsed.get("Preferred-Languages"), undefined, "absent means English");
  assert.equal(parsed.size, 4, "no extra field ships by accident");
});

test("security.txt: Expires rolls 180 days and never overflows the month", () => {
  assert.equal(fields(buildSecurityTxt(NOW)).get("Expires"), "2026-07-30T10:00:00.000Z");
});

test("security.txt: output is stable for a fixed clock", () => {
  assert.equal(buildSecurityTxt(NOW), buildSecurityTxt(new Date(NOW.getTime())));
});

test("security.txt: canonical URL matches the site origin", () => {
  assert.equal(SECURITY_TXT_URL, `https://alnah.me${SECURITY_TXT_PATH}`);
});
