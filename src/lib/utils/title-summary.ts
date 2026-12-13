import type { Title } from "@/lib/types/title";

const summaries = new Map<string, Promise<string>>();

export function titleSummary(title: Title) {
  const cached = summaries.get(title.wikiTitle);
  if (cached) return cached;

  const request = fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.wikiTitle)}`,
  ).then(async (response) => {
    if (!response.ok) throw new Error(`Synopsis request failed: ${response.status}`);
    const data: { extract?: string } = await response.json();
    return data.extract?.trim() || "No fuller description is available.";
  });
  summaries.set(title.wikiTitle, request);
  return request;
}
