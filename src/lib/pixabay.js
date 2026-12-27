const API_BASE = "https://pixabay.com/api/";
const API_KEY = import.meta.env.VITE_API_KEY;

export const hasApiKey = Boolean(API_KEY);

const MISSING_KEY_MESSAGE =
  "Pixabay API key is missing. Add VITE_API_KEY to your .env file and restart the dev server.";

function buildUrl(params) {
  if (!API_KEY) throw new Error(MISSING_KEY_MESSAGE);

  const search = new URLSearchParams({
    key: API_KEY,
    image_type: "photo",
    safesearch: "true",
    lang: "en",
  });

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });

  return `${API_BASE}?${search.toString()}`;
}

async function request(params, signal) {
  const url = buildUrl(params);
  const response = await fetch(url, { signal });

  if (!response.ok) {
    if (response.status === 400) {
      let detail = "";
      try {
        const body = await response.json();
        detail = body?.error || "";
      } catch {
        // ignore malformed error bodies
      }
      throw new Error(detail || "Pixabay couldn't process that request. Please try again.");
    }
    if (response.status === 429) {
      throw new Error("Pixabay's rate limit was reached. Wait a moment and try again.");
    }
    throw new Error(`Pixabay request failed (${response.status}). Please try again.`);
  }

  return response.json();
}

/**
 * Pixabay's API returns media URLs through its /get/ delivery endpoint, which can be
 * rate-limited. The same images are also available on cdn.pixabay.com using the
 * path from previewURL with a different size suffix (_640 / _1280).
 */
function deriveCdnUrl(previewUrl, size) {
  if (!previewUrl) return "";
  if (!/_150\.(jpe?g|png|webp|gif)$/i.test(previewUrl)) return "";
  return previewUrl.replace(/_150\.(jpe?g|png|webp|gif)$/i, (_, ext) => `_${size}.${ext}`);
}

function normalizePhoto(hit) {
  if (!hit) return hit;
  const previewUrl = hit.previewURL || "";
  return {
    ...hit,
    cdnWebformatURL: hit.cdnWebformatURL || deriveCdnUrl(previewUrl, "640"),
    cdnLargeImageURL: hit.cdnLargeImageURL || deriveCdnUrl(previewUrl, "1280"),
  };
}

/** Preferred image sources for grid cards, with the API URL as a fallback. */
export function getWebformatSources(photo) {
  if (!photo) return [];
  const cdnUrl = photo.cdnWebformatURL || deriveCdnUrl(photo.previewURL, "640");
  return [...new Set([cdnUrl, photo.webformatURL].filter(Boolean))];
}

/** Preferred full-size preview sources for the detail page, with API URLs as fallback. */
export function getLargeSources(photo) {
  if (!photo) return [];
  const cdnUrl = photo.cdnLargeImageURL || deriveCdnUrl(photo.previewURL, "1280");
  return [...new Set([cdnUrl, photo.largeImageURL].filter(Boolean))];
}

export async function searchPhotos({
  query = "",
  page = 1,
  perPage = 30,
  category = "",
  orientation = "",
  color = "",
  order = "popular",
  signal,
} = {}) {
  const data = await request(
    {
      q: query,
      page,
      per_page: perPage,
      category,
      orientation,
      colors: color,
      order,
    },
    signal
  );

  return {
    hits: Array.isArray(data.hits) ? data.hits.map(normalizePhoto) : [],
    totalHits: data.totalHits || 0,
  };
}

export async function getPhoto(id, signal) {
  const data = await request({ id }, signal);
  return Array.isArray(data.hits) && data.hits.length > 0 ? normalizePhoto(data.hits[0]) : null;
}

export async function getRelatedPhotos(photo, signal) {
  if (!photo) return [];

  const tags = (photo.tags || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  const query = tags[0] || photo.name || "abstract";

  const data = await searchPhotos({
    query,
    perPage: 13,
    order: "popular",
    signal,
  });

  return data.hits.filter((item) => item.id !== photo.id).slice(0, 12);
}
