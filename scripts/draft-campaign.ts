import path from "node:path";
import { buildCampaignPayload, type CampaignPayload } from "../src/lib/campaign-body.ts";
import { checkCampaign } from "../src/lib/campaign-checks.ts";
import { createDraft, sendTest, type ListmonkConfig } from "../src/lib/listmonk.ts";
import { getMarkdownEntries, type MarkdownPostEntry } from "../src/lib/post-files.ts";

const contentRoot = path.join(process.cwd(), "src/content/posts");

function exitWithError(error: unknown): never {
  console.error(`newsletter: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

function readArguments(argv: string[]) {
  const slugIndex = argv.indexOf("--slug");

  return {
    slug: slugIndex === -1 ? undefined : argv[slugIndex + 1],
    dryRun: argv.includes("--dry-run")
  };
}

function findEntry(entries: MarkdownPostEntry[], slug: string) {
  const entry = entries.find((candidate) => candidate.slug === slug);

  if (!entry) {
    exitWithError(new Error(`no post with slug "${slug}" under src/content/posts`));
  }

  return entry;
}

/** Secrets come from the environment only: never from arguments, never from the repo. */
function readListmonkSettings() {
  const baseUrl = process.env.LISTMONK_URL?.trim();
  const token = process.env.LISTMONK_TOKEN?.trim();
  const listUuid = process.env.LIST_UUID?.trim();
  const testTo = process.env.LISTMONK_TEST_TO?.trim();

  const missing = [
    ["LISTMONK_URL", baseUrl],
    ["LISTMONK_TOKEN", token],
    ["LIST_UUID", listUuid],
    ["LISTMONK_TEST_TO", testTo]
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (!baseUrl || !token || !listUuid || !testTo) {
    exitWithError(new Error(`missing environment variables: ${missing.join(", ")}`));
  }

  return { baseUrl, token, listUuid, testTo };
}

const { slug, dryRun } = readArguments(process.argv.slice(2));

if (!slug) {
  console.error("usage: node scripts/draft-campaign.ts --slug <slug> [--dry-run]");
  process.exit(1);
}

const entry = findEntry(await getMarkdownEntries(contentRoot), slug);

let payload: CampaignPayload;
let warnings: string[];

try {
  payload = buildCampaignPayload(entry);
  warnings = checkCampaign(payload, slug);
} catch (error) {
  exitWithError(error);
}

for (const warning of warnings) {
  console.warn(warning);
}

if (dryRun) {
  // Both parts go out together: the campaign needs the text alternative too.
  process.stdout.write(`${payload.body}\n\n=== text alternative ===\n${payload.altBody}\n`);
  process.exit(0);
}

const settings = readListmonkSettings();
const config: ListmonkConfig = {
  baseUrl: settings.baseUrl,
  token: settings.token,
  fetch: globalThis.fetch
};

try {
  const draft = await createDraft(payload, settings.listUuid, config);
  await sendTest(payload, draft, settings.testTo, config);
  console.error(`newsletter: draft ${draft.campaignId} ready, test sent to ${settings.testTo}`);
} catch (error) {
  exitWithError(error);
}
