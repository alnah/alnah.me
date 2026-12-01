import { SITE } from "../config/site.ts";
import { formatDate, markdownToPlainText } from "./content/format.ts";
import type { MarkdownPostEntry } from "./post-files.ts";

export type CampaignPayload = {
  name: string;
  subject: string;
  body: string;
  altBody: string;
};

// Em dash, as documented in docs/newsletter-campaign.md.
const SEPARATOR = " — ";

export function campaignSubject(entry: MarkdownPostEntry): string {
  return `${SITE.title}${SEPARATOR}${entry.postData.title}`;
}

/**
 * Build the Listmonk campaign fields from a post. The Markdown body is kept as
 * written: Listmonk renders it, so no conversion happens here.
 */
export function buildCampaignPayload(entry: MarkdownPostEntry): CampaignPayload {
  const body = entry.postData.newsletter;

  if (!body) {
    throw new Error(
      `Post "${entry.slug}" has no newsletter body: add the "newsletter" frontmatter field`
    );
  }

  return {
    name: `${entry.slug}${SEPARATOR}${formatDate(entry.postData.date)}`,
    subject: campaignSubject(entry),
    body,
    altBody: markdownToPlainText(body)
  };
}
