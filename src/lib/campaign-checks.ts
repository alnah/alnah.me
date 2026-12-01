import type { CampaignPayload } from "./campaign-body.ts";

const TRACKING_TAGS = ["{{ TrackView }}", "{{ TrackLink }}"];
const BODY_WARNING_LENGTH = 1200;
const EXCERPT_LENGTH = 60;
const FIELDS = ["body", "altBody"] as const;
const RELATIVE_LINK = /\]\((\/[^)]*)\)/;

type Field = (typeof FIELDS)[number];

function excerpt(value: string) {
  return value.length > EXCERPT_LENGTH ? `${value.slice(0, EXCERPT_LENGTH)}…` : value;
}

function campaignError(slug: string, field: Field, reason: string, value: string) {
  return new Error(`campaign "${slug}": ${field} ${reason}: "${excerpt(value)}"`);
}

/**
 * Blocking controls on the payload Listmonk would receive. The first failure
 * throws: a broken campaign must never reach a draft, let alone an inbox.
 * Returns the non-blocking warnings for the caller to print.
 */
export function checkCampaign(payload: CampaignPayload, slug: string): string[] {
  for (const tag of TRACKING_TAGS) {
    for (const field of FIELDS) {
      if (payload[field].includes(tag)) {
        throw campaignError(slug, field, `must not contain ${tag}`, payload[field]);
      }
    }
  }

  for (const field of FIELDS) {
    if (!payload[field].trim()) {
      throw campaignError(slug, field, "is empty", payload[field]);
    }
  }

  for (const field of FIELDS) {
    const relativeLink = payload[field].match(RELATIVE_LINK)?.[1];

    if (relativeLink) {
      throw campaignError(slug, field, "has a relative link", relativeLink);
    }
  }

  if (payload.body.length > BODY_WARNING_LENGTH) {
    return [
      `campaign "${slug}": body is ${payload.body.length} characters, above ${BODY_WARNING_LENGTH}`,
    ];
  }

  return [];
}
