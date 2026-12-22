import type { Title } from "@/lib/types/title";

const artworkRequests = new Map<string, Promise<string | null>>();

export function artworkFor(
  title: Title,
  preferStill = false,
): Promise<string | null> {
  if (title.kind === "Series" && title.director === "Placeholder") return Promise.resolve(null);
  const cacheKey = `${title.wikiTitle}:${preferStill ? "still" : "artwork"}`;
  const cached = artworkRequests.get(cacheKey);
  if (cached) return cached;

  const request = (async () => {
    const base = "https://en.wikipedia.org/api/rest_v1/page/";
    const page = encodeURIComponent(title.wikiTitle);
    if (title.shape === "l" || preferStill) {
      const response = await fetch(`${base}media-list/${page}`);
      if (!response.ok) throw new Error(`Artwork request failed: ${response.status}`);
      const data: { items?: { type?: string; title?: string; srcset?: { src: string }[] }[] } = await response.json();
      const candidates = (data.items ?? [])
        .filter((item) => item.type === "image" && item.srcset?.length)
        .filter((item) => !/poster|logo|icon|flag|map|signature/i.test(item.title ?? ""))
        .map((item) => item.srcset?.at(-1)?.src)
        .filter((url): url is string => !!url && url.includes("/wikipedia/commons/"))
        .map((url) => (url.startsWith("//") ? `https:${url}` : url).replace(/\/\d+px-/, "/500px-"));
      return candidates[0] ?? null;
    }

    const response = await fetch(`${base}summary/${page}`);
    if (!response.ok) throw new Error(`Artwork request failed: ${response.status}`);
    const data: { thumbnail?: { source?: string } } = await response.json();
    const image = data.thumbnail?.source;
    if (!image?.includes("/wikipedia/commons/")) return null;
    return (image.startsWith("//") ? `https:${image}` : image).replace(/\/\d+px-/, "/500px-");
  })();

  artworkRequests.set(cacheKey, request);
  return request;
}
