import { describe, expect, it } from "vitest";

import { normalizeInstagram } from "@/server/business/instagram";

describe("normalizeInstagram", () => {
  it.each([
    ["@cofeina.pa", "cofeina.pa"],
    ["cofeina.pa", "cofeina.pa"],
    ["https://instagram.com/cofeina.pa", "cofeina.pa"],
    ["https://instagram.com/cofeina.pa/", "cofeina.pa"],
    ["http://www.instagram.com/cofeina.pa", "cofeina.pa"],
    ["http://www.instagram.com/cofeina.pa/", "cofeina.pa"],
  ])("accepts %s", (input, expected) => {
    expect(normalizeInstagram(input)).toBe(expected);
  });

  it.each([
    "instagram no valido",
    "https://instagram.com//cofeina.pa",
    "https://instagram.com/cofeina.pa?utm_source=qr",
    "https://instagram.com/cofeina.pa#bio",
    "https://instagram.com:443/cofeina.pa",
    "https://user:pass@instagram.com/cofeina.pa",
    "https://www.instagram.com.evil.com/cofeina.pa",
    "https://sub.instagram.com/cofeina.pa",
    "https://instagram.com/cofeina.pa/posts",
    "@cofeina-pa",
  ])("rejects malformed Instagram profile %s", (input) => {
    expect(() => normalizeInstagram(input)).toThrowError(
      /^Instagram no válido$/,
    );
  });
});
