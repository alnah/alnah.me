import assert from "node:assert/strict";
import test from "node:test";
import type { CampaignPayload } from "../../src/lib/campaign-body.ts";
import { checkCampaign } from "../../src/lib/campaign-checks.ts";

const slug = "cecrl";

const cleanBody = "## Bonjour\n\nLisez [le billet](https://alnah.me/articles/cecrl/).";

function payloadWith(overrides: Partial<CampaignPayload> = {}): CampaignPayload {
  return {
    name: `cecrl — 6 nov. 2026`,
    subject: "Le FLE et la tech — Cadrer une séquence avec le CECRL",
    body: cleanBody,
    altBody: "Bonjour Lisez le billet.",
    ...overrides
  };
}

/** No open or click tracking: the campaign leaves no trace in the inbox. */
test("campaign checks: tracking tags are refused", () => {
  assert.throws(() => checkCampaign(payloadWith({ body: `{{ TrackView }}${cleanBody}` }), slug), /TrackView/);
  assert.throws(
    () => checkCampaign(payloadWith({ altBody: `{{ TrackLink }} Lisez le billet.` }), slug),
    /TrackLink/
  );
});

/** An empty body would send a blank email; the failure names the field. */
test("campaign checks: blank fields are refused", () => {
  assert.throws(() => checkCampaign(payloadWith({ body: "   \n " }), slug), /body/);
  assert.throws(() => checkCampaign(payloadWith({ altBody: "" }), slug), /altBody/);
});

/** Relative links break once the email leaves the site. */
test("campaign checks: relative links are refused", () => {
  const body = "## Bonjour\n\nLisez [le billet](/articles/cecrl/).";

  assert.throws(() => checkCampaign(payloadWith({ body }), slug), /\/articles\/cecrl\//);
});

/** A long body is a readability warning, not a blocker. */
test("campaign checks: long bodies warn", () => {
  const warnings = checkCampaign(payloadWith({ body: "mot ".repeat(320) }), slug);

  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /body/);
  assert.match(warnings[0], /1200/);
});

/** A clean payload passes with no warning at all. */
test("campaign checks: clean payload", () => {
  assert.deepEqual(checkCampaign(payloadWith(), slug), []);
});
