import path from "node:path";
import { buildCampaignPayload, type CampaignPayload } from "../src/lib/campaign-body.ts";
import { checkCampaign } from "../src/lib/campaign-checks.ts";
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

if (!dryRun) {
  exitWithError(new Error("pushing to Listmonk is not implemented yet, use DRY=1"));
}

process.stdout.write(`${payload.body}\n`);
