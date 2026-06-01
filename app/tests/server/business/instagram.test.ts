import { describe, expect, it } from "vitest";

import { normalizeInstagram } from "@/server/business/instagram";

describe("normalizeInstagram", () => {
  it.each([
    ["cofeina.pa", "cofeina.pa"],
    ["@cofeina.pa", "cofeina.pa"],
    ["https://instagram.com/cofeina.pa/", "cofeina.pa"],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeInstagram(input)).toBe(expected);
  });

  it.each([
    "instagram no valido",
    "https://instagram.com//cofeina.pa",
    "@cofeina-pa",
  ])("rejects malformed Instagram profile %s", (input) => {
    expect(() => normalizeInstagram(input)).toThrowError(
      /^Instagram no válido$/,
    );
  });
});
