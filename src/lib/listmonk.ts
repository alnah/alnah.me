import type { CampaignPayload } from "./campaign-body.ts";

export type ListmonkConfig = {
  baseUrl: string;
  token: string;
  fetch: typeof fetch;
};

export type CampaignDraft = {
  campaignId: number;
  listId: number;
};

type ListSummary = { id: number; uuid: string };
type ListsResponse = { data: { results: ListSummary[] } };
type CampaignSummary = { id: number; name: string; status: string };
type CampaignsResponse = { data: { results: CampaignSummary[] } };
type CampaignResponse = { data: { id: number } };

const REQUEST_TIMEOUT_MS = 10_000;

function endpoint(config: ListmonkConfig, path: string) {
  return `${config.baseUrl.replace(/\/+$/, "")}${path}`;
}

/**
 * One authenticated JSON call. Non-2xx responses throw with the status and a
 * short body excerpt: an API refusal must never look like a draft.
 */
async function requestJson<T>(
  config: ListmonkConfig,
  path: string,
  init: RequestInit
): Promise<T> {
  const response = await config.fetch(endpoint(config, path), {
    ...init,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      authorization: `token ${config.token}`,
      "content-type": "application/json",
      ...init.headers
    }
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Listmonk ${init.method ?? "GET"} ${path} failed with ${response.status}: ${body.slice(0, 200)}`
    );
  }

  return (await response.json()) as T;
}

/** Fields shared by creation, update, and test sends: the API accepts the same shape. */
function campaignFields(payload: CampaignPayload, listId: number) {
  return {
    name: payload.name,
    subject: payload.subject,
    body: payload.body,
    altbody: payload.altBody,
    content_type: "markdown",
    type: "regular",
    messenger: "email",
    lists: [listId]
  };
}

/** The API targets numeric list ids; the environment exposes the list UUID. */
async function resolveListId(listUuid: string, config: ListmonkConfig): Promise<number> {
  const body = await requestJson<ListsResponse>(config, "/api/lists?minimal=true", {
    method: "GET"
  });

  const list = body.data.results.find((candidate) => candidate.uuid === listUuid);

  if (!list) {
    throw new Error(`No Listmonk list with uuid "${listUuid}"`);
  }

  return list.id;
}

/** Re-running the command must update the same draft, not create a second one. */
async function findDraftId(name: string, config: ListmonkConfig): Promise<number | undefined> {
  const query = new URLSearchParams({ status: "draft", query: name }).toString();
  const body = await requestJson<CampaignsResponse>(config, `/api/campaigns?${query}`, {
    method: "GET"
  });

  return body.data.results.find(
    (candidate) => candidate.name === name && candidate.status === "draft"
  )?.id;
}

/** Create or refresh the draft. The campaign stays unsent: a human presses Send. */
export async function createDraft(
  payload: CampaignPayload,
  listUuid: string,
  config: ListmonkConfig
): Promise<CampaignDraft> {
  const listId = await resolveListId(listUuid, config);
  const existingId = await findDraftId(payload.name, config);

  const body = await requestJson<CampaignResponse>(
    config,
    existingId ? `/api/campaigns/${existingId}` : "/api/campaigns",
    {
      method: existingId ? "PUT" : "POST",
      body: JSON.stringify(campaignFields(payload, listId))
    }
  );

  return { campaignId: body.data.id, listId };
}

/**
 * Send the test to one address. The endpoint renders the request payload, not
 * the stored draft, so every campaign field travels with it.
 */
export async function sendTest(
  payload: CampaignPayload,
  draft: CampaignDraft,
  to: string,
  config: ListmonkConfig
): Promise<void> {
  await requestJson<unknown>(config, `/api/campaigns/${draft.campaignId}/test`, {
    method: "POST",
    body: JSON.stringify({ ...campaignFields(payload, draft.listId), subscribers: [to] })
  });
}
