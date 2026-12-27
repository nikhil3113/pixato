export function formatCompact(value) {
  const number = Number(value) || 0;
  if (number < 1000) return number.toLocaleString("en-US");
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(number);
}

export function formatTotal(totalHits) {
  const number = Number(totalHits) || 0;
  if (number >= 500) return "500+";
  return number.toLocaleString("en-US");
}

export function getTags(tags) {
  const seen = new Set();
  const result = [];

  for (const raw of (tags || "").split(",")) {
    const tag = raw.trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(tag);
  }

  return result;
}

export function capitalize(text = "") {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function titleCaseList(text = "") {
  return (text || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 3)
    .map(capitalize)
    .join(" · ");
}

export function slugify(text = "") {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "pixato-photo"
  );
}
