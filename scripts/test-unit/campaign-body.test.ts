import assert from "node:assert/strict";
import test from "node:test";
import { buildCampaignPayload } from "../../src/lib/campaign-body.ts";
import { formatDate } from "../../src/lib/content/format.ts";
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

/** The subject is the article title; the campaign name keeps the post metadata. */
test("campaign body: subject and name", () => {
  const payload = buildCampaignPayload(entry);

  assert.equal(payload.subject, entry.postData.title);
  assert.equal(payload.name, `${entry.slug} — ${formatDate(entry.postData.date)}`);
});

const articleUrl = "https://alnah.me/articles/cecrl/";

/** The script appends the call to action after the prose, exactly once. */
test("campaign body: call to action after the prose", () => {
  const payload = buildCampaignPayload(entry);
  const buttonRoots = payload.body.match(/<table role="presentation"/g) ?? [];

  assert.ok(payload.body.startsWith(newsletterBody));
  assert.equal(buttonRoots.length, 1);
  assert.ok(payload.body.includes("Lire l'article"));
  assert.ok(payload.body.includes(`href="${articleUrl}"`));
  assert.ok(payload.body.includes('role="presentation"'));
  assert.ok(payload.body.includes("padding:19px 34px"));
  assert.ok(payload.body.includes("background:#343a40"));
  assert.ok(payload.body.includes("color:#ffffff"));
  assert.ok(payload.body.includes("font-size:20px"));
  assert.ok(payload.body.includes("font-weight:700"));
  assert.ok(payload.body.includes("border-radius:999px"));
});

/** Writers never paste the button: it is generated from the slug alone. */
test("campaign body: call to action without an authored link", () => {
  const prose = "## Bonjour\n\nAucun lien dans cette prose.";
  const payload = buildCampaignPayload({
    ...entry,
    postData: { ...entry.postData, newsletter: prose }
  });

  assert.ok(payload.body.startsWith(prose));
  assert.ok(payload.body.includes(`href="${articleUrl}"`));
  assert.equal((payload.body.match(/<table role="presentation"/g) ?? []).length, 1);
  assert.ok(payload.altBody.includes(`Lire l'article : ${articleUrl}`));
});

/** No template applies to the text part: signature and footer carry it. */
test("campaign body: plain-text alternative carries signature and footer", () => {
  const { altBody } = buildCampaignPayload(entry);

  assert.ok(altBody.startsWith("Bonjour Lisez le billet."));
  assert.ok(altBody.includes(`Lire l'article : ${articleUrl}`));
  assert.ok(altBody.includes("Alexis Nahan\nwww.alnah.me"));
  // Plain text has no hyperlink: the mailbox address is printed as is.
  assert.ok(altBody.includes("contact@alnah.me"));
  assert.ok(altBody.includes("https://alnah.me/confidentialite/"));
  assert.ok(altBody.includes("{{ UnsubscribeURL }}"));
  assert.ok(altBody.includes("© Alexis Nahan • www.alnah.me"));
  assert.doesNotMatch(altBody, /<[^>]+>/);
});

/** The text part follows the documented order: prose, CTA, signature, footer. */
test("campaign body: plain-text alternative order", () => {
  const { altBody } = buildCampaignPayload(entry);
  const markers = [
    "Bonjour Lisez le billet.",
    `Lire l'article : ${articleUrl}`,
    "Alexis Nahan\nwww.alnah.me",
    "\n\n--\nVous recevez ce message parce que vous vous êtes inscrit à ma newsletter.",
    "{{ UnsubscribeURL }}",
    "https://alnah.me/confidentialite/",
    "contactez-moi",
    "© Alexis Nahan • www.alnah.me"
  ];
  const positions = markers.map((marker) => altBody.indexOf(marker));

  assert.ok(positions.every((position) => position !== -1));

  for (let index = 1; index < positions.length; index += 1) {
    assert.ok(positions[index] > positions[index - 1]);
  }
});

/** The frontmatter stays prose only: the script adds the button, never the writer. */
test("campaign body: the newsletter field stays prose", () => {
  const payload = buildCampaignPayload(entry);

  assert.equal(entry.postData.newsletter, newsletterBody);
  assert.equal(payload.body.slice(0, newsletterBody.length), newsletterBody);
  assert.ok(payload.body.slice(newsletterBody.length).startsWith("\n\n<table"));
  assert.ok(payload.body.trimEnd().endsWith("</table>"));
});

/** A post without a newsletter body cannot produce a campaign. */
test("campaign body: a post without a newsletter body is rejected", () => {
  const { newsletter: _omitted, ...postData } = entry.postData;

  assert.throws(() => buildCampaignPayload({ ...entry, postData }), /cecrl/);
});
