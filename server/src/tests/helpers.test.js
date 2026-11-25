import { describe, expect, test } from "@jest/globals";
import { cleanTags, escapeSearch, canCountView } from "../utils/postHelpers.js";

describe("postHelpers", () => {
  test("cleans, lowercases, deduplicates tags and limits to 5", () => {
    const tags = cleanTags([" #React ", "JS", "react", "", "css", "node", "mongo", "extra"]);
    expect(tags).toEqual(["react", "js", "css", "node", "mongo"]);
  });

  test("escapes special regex characters in search query", () => {
    expect(escapeSearch("c++ (test).*")).toBe("c\\+\\+ \\(test\\)\\.\\*");
  });

  test("blocks duplicate view count within cooldown and allows after cooldown", () => {
    const map = new Map();
    const t0 = 100000;

    expect(canCountView(map, "p1", "user:1", t0, 60000)).toBe(true);
    expect(canCountView(map, "p1", "user:1", t0 + 5000, 60000)).toBe(false);
    expect(canCountView(map, "p1", "user:2", t0 + 5000, 60000)).toBe(true);
    expect(canCountView(map, "p1", "user:1", t0 + 61000, 60000)).toBe(true);
  });
});
