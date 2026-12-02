import assert from "node:assert/strict";
import test from "node:test";
import type { CampaignPayload } from "../../src/lib/campaign-body.ts";
import { createDraft, sendTest } from "../../src/lib/listmonk.ts";

const baseUrl = "https://list.example.com/";
const token = "test-token";
const listUuid = "11111111-2222-4333-8444-555555555555";
const otherList = { id: 3, uuid: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee" };
const targetList = { id: 7, uuid: listUuid };
const recipient = "test@example.com";

const payload: CampaignPayload = {
  name: "cecrl — 6 nov. 2026",
  subject: "Le FLE et la tech — Cadrer une séquence avec le CECRL",
  body: "## Bonjour\n\nLisez le billet.",
  altBody: "Bonjour Lisez le billet."
};

const campaignBody = {
  name: payload.name,
  subject: payload.subject,
  body: payload.body,
  altbody: payload.altBody,
  content_type: "markdown",
  type: "regular",
  messenger: "email",
  lists: [7]
};

type RecordedRequest = {
  url: string;
  method: string;
  authorization: string | null;
  body: unknown;
};

/** Canned transport: records every call and replays queued JSON responses. */
function stubFetch(responses: Array<{ status?: number; json: unknown }>) {
  const requests: RecordedRequest[] = [];

  const fetchImpl = async (input: string | URL | Request, init?: RequestInit) => {
    requests.push({
      url: String(input),
      method: init?.method ?? "GET",
      authorization: new Headers(init?.headers).get("authorization"),
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined
    });

    const response = responses.shift();

    if (!response) {
      return new Response("no response queued", { status: 500 });
    }

    return new Response(JSON.stringify(response.json), {
      status: response.status ?? 200,
      headers: { "content-type": "application/json" }
    });
  };

  return { fetch: fetchImpl as unknown as typeof fetch, requests };
}

/** The list UUID is what the environment exposes; the API wants the numeric id. */
test("listmonk: createDraft resolves the list and creates a markdown campaign", async () => {
  const { fetch, requests } = stubFetch([
    { json: { data: { results: [otherList, targetList] } } },
    { json: { data: { results: [] } } },
    { json: { data: { id: 42 } } }
  ]);

  const draft = await createDraft(payload, listUuid, { baseUrl, token, fetch });

  assert.deepEqual(draft, { campaignId: 42, listId: 7 });
  assert.equal(requests.length, 3);
  assert.equal(requests[0].url, "https://list.example.com/api/lists?minimal=true");
  assert.equal(requests[0].authorization, "token test-token");

  const searchUrl = new URL(requests[1].url);
  assert.equal(searchUrl.pathname, "/api/campaigns");
  assert.equal(searchUrl.searchParams.get("status"), "draft");
  assert.equal(searchUrl.searchParams.get("query"), payload.name);

  assert.equal(requests[2].url, "https://list.example.com/api/campaigns");
  assert.equal(requests[2].method, "POST");
  assert.equal(requests[2].authorization, "token test-token");
  assert.deepEqual(requests[2].body, campaignBody);
});

/** Running the command twice updates the same draft instead of duplicating it. */
test("listmonk: createDraft updates an existing draft with the same name", async () => {
  const { fetch, requests } = stubFetch([
    { json: { data: { results: [targetList] } } },
    { json: { data: { results: [{ id: 9, name: payload.name, status: "draft" }] } } },
    { json: { data: { id: 9 } } }
  ]);

  const draft = await createDraft(payload, listUuid, { baseUrl, token, fetch });

  assert.deepEqual(draft, { campaignId: 9, listId: 7 });
  assert.equal(requests.length, 3);
  assert.equal(requests[2].url, "https://list.example.com/api/campaigns/9");
  assert.equal(requests[2].method, "PUT");
  assert.deepEqual(requests[2].body, campaignBody);
});

/** A missing list must fail before any campaign exists. */
test("listmonk: an unknown list UUID stops before creating a campaign", async () => {
  const { fetch, requests } = stubFetch([{ json: { data: { results: [otherList] } } }]);

  await assert.rejects(createDraft(payload, listUuid, { baseUrl, token, fetch }), /11111111-2222/);
  assert.equal(requests.length, 1);
});

/** HTTP failures must name the status, never a silent no-op. */
test("listmonk: HTTP failures surface the status", async () => {
  const { fetch } = stubFetch([
    { json: { data: { results: [targetList] } } },
    { json: { data: { results: [] } } },
    { status: 500, json: { message: "server error" } }
  ]);

  await assert.rejects(createDraft(payload, listUuid, { baseUrl, token, fetch }), /500/);
});

/** The test send carries the whole campaign: the API ignores the stored draft. */
test("listmonk: sendTest posts the campaign fields to one address", async () => {
  const { fetch, requests } = stubFetch([{ json: { data: true } }]);

  await sendTest(payload, { campaignId: 42, listId: 7 }, recipient, { baseUrl, token, fetch });

  assert.equal(requests[0].url, "https://list.example.com/api/campaigns/42/test");
  assert.equal(requests[0].method, "POST");
  assert.equal(requests[0].authorization, "token test-token");
  assert.deepEqual(requests[0].body, { ...campaignBody, subscribers: [recipient] });
});

/** Only a human presses Send: the module must expose no status endpoint. */
test("listmonk: the module exposes no send or status call", async () => {
  const module = await import("../../src/lib/listmonk.ts");

  assert.deepEqual(Object.keys(module).sort(), ["createDraft", "sendTest"]);
});
