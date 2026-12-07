import assert from "node:assert/strict";
import { SECURITY_TXT_PATH, SECURITY_TXT_URL } from "../../src/lib/security-txt.ts";
import { assertIncludes, headerSection, readFile } from "../test-helpers.ts";

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const MAX_EXPIRES_DAYS = 366;
const SECURITY_CONTACT = "mailto:security@alnah.me";

/**
 * RFC 9116 contract on the built site: the file ships at the well-known path,
 * every line is `Name: value`, `Contact` and `Canonical` are the ones the site
 * publishes, `Expires` stays in the future, the type is explicit, and the root
 * path stays a redirect so a duplicate text file can never appear.
 */
export function checkSecurityTxt({ headers, redirects }: { headers: string; redirects: string }): void {
  const content = readFile(`dist${SECURITY_TXT_PATH}`);
  const fields = new Map<string, string[]>();

  for (const line of content.split("\n")) {
    if (!line.trim() || line.startsWith("#")) {
      continue;
    }

    const separator = line.indexOf(": ");

    assert.notEqual(separator, -1, `security.txt malformed line: ${line}`);
    const name = line.slice(0, separator);
    assert.match(name, /^[A-Za-z][A-Za-z-]*$/, `security.txt malformed field name: ${name}`);

    fields.set(name, [...(fields.get(name) ?? []), line.slice(separator + 2)]);
  }

  assert.deepEqual(fields.get("Contact"), [SECURITY_CONTACT], "security.txt Contact is the security mailbox");
  assert.equal(fields.get("Preferred-Languages"), undefined, "security.txt leaves the language implicit");

  const [expiresValue, ...extraExpires] = fields.get("Expires") ?? [];
  assert.ok(expiresValue, "security.txt must declare Expires");
  assert.deepEqual(extraExpires, [], "security.txt must declare Expires once");

  const expires = new Date(expiresValue);
  const now = Date.now();
  assert.ok(!Number.isNaN(expires.getTime()), `security.txt Expires is not a date: ${expiresValue}`);
  assert.ok(expires.getTime() > now, `security.txt Expires is in the past: ${expiresValue}`);
  assert.ok(
    expires.getTime() <= now + MAX_EXPIRES_DAYS * DAY_IN_MS,
    `security.txt Expires is more than a year ahead: ${expiresValue}`
  );

  assert.deepEqual(fields.get("Canonical"), [SECURITY_TXT_URL], "security.txt Canonical is the well-known URL");
  assert.match(
    (fields.get("Policy") ?? []).join(""),
    /^https:\/\/github\.com\/alnah\/alnah\.me\/blob\/main\/SECURITY\.md$/,
    "security.txt Policy points at the public disclosure policy"
  );

  assertIncludes(
    headerSection(headers, SECURITY_TXT_PATH),
    "Content-Type: text/plain; charset=utf-8",
    "security.txt response type"
  );
  assertIncludes(
    redirects,
    "/security.txt /.well-known/security.txt 301",
    "legacy root path redirects to the well-known file"
  );
}
