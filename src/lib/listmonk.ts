import type { CampaignPayload } from "./campaign-body.ts";

export type ListmonkConfig = {
  baseUrl: string;
  token: string;
  fetch: typeof fetch;
};

type ListSummary = { id: number; uuid: string };
type ListsResponse = { data: { results: ListSummary[] } };
type CampaignResponse = { data: { id: number } };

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

/** Create a Markdown draft. The campaign stays unsent: a human presses Send. */
export async function createDraft(
  payload: CampaignPayload,
  listUuid: string,
  config: ListmonkConfig
): Promise<number> {
  const listId = await resolveListId(listUuid, config);

  const body = await requestJson<CampaignResponse>(config, "/api/campaigns", {
    method: "POST",
    body: JSON.stringify({
      name: payload.name,
      subject: payload.subject,
      body: payload.body,
      altbody: payload.altBody,
      content_type: "markdown",
      type: "regular",
      lists: [listId]
    })
  });

  return body.data.id;
}

/** Send the draft to one address. Never to the list. */
export async function sendTest(
  campaignId: number,
  to: string,
  config: ListmonkConfig
): Promise<void> {
  await requestJson(config, `/api/campaigns/${campaignId}/test`, {
    method: "POST",
    body: JSON.stringify({ subscribers: [to] })
  });
}
