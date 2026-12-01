import assert from "node:assert/strict";
import test from "node:test";
import { SITE } from "../../src/config/site.ts";
import { buildCampaignPayload, campaignSubject } from "../../src/lib/campaign-body.ts";
import { formatDate, markdownToPlainText } from "../../src/lib/content/format.ts";
import type { MarkdownPostEntry } from "../../src/lib/post-files.ts";

const newsletterBody = `## Bonjour

Lisez [le billet](https://alnah.me/articles/cecrl/).`;

const entry: MarkdownPostEntry = {
  file: "/tmp/posts/cecrl/index.md",
  markdown: "",
  slug: "cecrl",
  aliases: [],
  category: "enseigner",
  tags: ["pédagogie"],
  bodyMarkdown: "",
  postData: {
    title: "Cadrer une séquence avec le CECRL",
    date: new Date("2026-11-06T00:00:00.000Z"),
    draft: false,
    description: "Description du billet.",
    category: "enseigner",
    tags: ["pédagogie"],
    newsletter: newsletterBody
  }
};

/** Subject and campaign name follow the documented campaign template. */
test("campaign body: subject and name", () => {
  const subject = campaignSubject(entry);

  assert.equal(subject, `${SITE.title} — ${entry.postData.title}`);
  assert.ok(subject.includes("—"), "em dash separates the site name from the title");
  assert.equal(buildCampaignPayload(entry).name, `${entry.slug} — ${formatDate(entry.postData.date)}`);
});

/** Listmonk renders the Markdown body; the text alternative is derived from it. */
test("campaign body: markdown body and plain-text alternative", () => {
  const payload = buildCampaignPayload(entry);

  assert.equal(payload.body, newsletterBody);
  assert.equal(payload.altBody, markdownToPlainText(newsletterBody));
  assert.ok(!payload.altBody.includes("#"));
  assert.ok(!payload.altBody.includes("]("));
});

/** A post without a newsletter body cannot produce a campaign. */
test("campaign body: a post without a newsletter body is rejected", () => {
  const { newsletter: _omitted, ...postData } = entry.postData;

  assert.throws(() => buildCampaignPayload({ ...entry, postData }), /cecrl/);
});
