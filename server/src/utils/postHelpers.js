// Helper functions for posts: tag cleanup, safe search regex, and view cooldown

export function cleanTags(rawTags) {
  if (!rawTags) return [];
  const arr = Array.isArray(rawTags) ? rawTags : String(rawTags).split(/[,\s]+/);
  const result = [];

  for (const item of arr) {
    const tag = String(item || "").trim().replace(/^#+/, "").toLowerCase();
    if (tag && tag.length <= 30 && !result.includes(tag)) {
      result.push(tag);
    }
    if (result.length >= 5) break;
  }

  return result;
}

export function escapeSearch(text) {
  return String(text || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Prevents incrementing viewsCount on every page reload within cooldownMs
export function canCountView(viewsMap, postId, viewerKey, now = Date.now(), cooldownMs = 600000) {
  const key = `${postId}:${viewerKey}`;
  const lastTime = viewsMap.get(key);

  if (lastTime && now - lastTime < cooldownMs) {
    return false;
  }

  // Keep memory bounded if many entries accumulate
  if (viewsMap.size > 5000) {
    viewsMap.clear();
  }

  viewsMap.set(key, now);
  return true;
}
