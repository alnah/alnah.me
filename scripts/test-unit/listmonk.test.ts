import assert from "node:assert/strict";
import test from "node:test";
import type { CampaignPayload } from "../../src/lib/campaign-body.ts";
import { createDraft, sendTest } from "../../src/lib/listmonk.ts";

const baseUrl = "https://list.example.com/";
const token = "test-token";
const listUuid = "11111111-2222-4333-8444-555555555555";

const payload: CampaignPayload = {
  name: "cecrl — 6 nov. 2026",
  subject: "Le FLE et la tech — Cadrer une séquence avec le CECRL",
  body: "## Bonjour\n\nLisez le billet.",
  altBody: "Bonjour Lisez le billet."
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
test("listmonk: createDraft resolves the list and posts a markdown campaign", async () => {
  const { fetch, requests } = stubFetch([
    {
      json: {
        data: {
          results: [
            { id: 3, uuid: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee" },
            { id: 7, uuid: listUuid }
          ]
        }
      }
    },
    { json: { data: { id: 42 } } }
  ]);

  const campaignId = await createDraft(payload, listUuid, { baseUrl, token, fetch });

  assert.equal(campaignId, 42);
  assert.equal(requests.length, 2);
  assert.equal(requests[0].url, "https://list.example.com/api/lists?minimal=true");
  assert.equal(requests[0].method, "GET");
  assert.equal(requests[0].authorization, "token test-token");
  assert.equal(requests[1].url, "https://list.example.com/api/campaigns");
  assert.equal(requests[1].method, "POST");
  assert.equal(requests[1].authorization, "token test-token");
  assert.deepEqual(requests[1].body, {
    name: payload.name,
    subject: payload.subject,
    body: payload.body,
    altbody: payload.altBody,
    content_type: "markdown",
    type: "regular",
    lists: [7]
  });
});

/** A missing list must fail before any campaign exists. */
test("listmonk: an unknown list UUID stops before creating a campaign", async () => {
  const { fetch, requests } = stubFetch([
    { json: { data: { results: [{ id: 3, uuid: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee" }] } } }
  ]);

  await assert.rejects(createDraft(payload, listUuid, { baseUrl, token, fetch }), /11111111-2222/);
  assert.equal(requests.length, 1);
});

/** HTTP failures must name the status, never a silent no-op. */
test("listmonk: HTTP failures surface the status", async () => {
  const { fetch } = stubFetch([
    { json: { data: { results: [{ id: 7, uuid: listUuid }] } } },
    { status: 500, json: { message: "server error" } }
  ]);

  await assert.rejects(createDraft(payload, listUuid, { baseUrl, token, fetch }), /500/);
});

/** The test send goes to one explicit address, never to the whole list. */
test("listmonk: sendTest targets one address", async () => {
  const { fetch, requests } = stubFetch([{ json: { data: { message: "ok" } } }]);

  await sendTest(42, "test@example.com", { baseUrl, token, fetch });

  assert.equal(requests[0].url, "https://list.example.com/api/campaigns/42/test");
  assert.equal(requests[0].method, "POST");
  assert.equal(requests[0].authorization, "token test-token");
  assert.deepEqual(requests[0].body, { subscribers: ["test@example.com"] });
});

/** Only a human presses Send: the module must expose no status endpoint. */
test("listmonk: the module exposes no send or status call", async () => {
  const module = await import("../../src/lib/listmonk.ts");

  assert.deepEqual(Object.keys(module).sort(), ["createDraft", "sendTest"]);
});
