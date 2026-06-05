import { describe, expect, it } from "vitest";

import {
  DEFAULT_BRAND_COLOR,
  getBrandTheme,
  normalizeBrandColor,
} from "@/lib/brandTheme";

describe("brand theme", () => {
  it("normalizes valid hex colors", () => {
    expect(normalizeBrandColor("#abc123")).toBe("#ABC123");
  });

  it("falls back when the color is invalid", () => {
    expect(normalizeBrandColor("rebeccapurple")).toBe(DEFAULT_BRAND_COLOR);
    expect(normalizeBrandColor(undefined)).toBe(DEFAULT_BRAND_COLOR);
  });

  it("derives reusable css color values", () => {
    expect(getBrandTheme("#123456")).toEqual({
      brandColor: "#123456",
      brandColorBorder: "rgba(18, 52, 86, 0.28)",
      brandColorHover: "rgba(18, 52, 86, 0.9)",
      brandColorSoft: "rgba(18, 52, 86, 0.12)",
    });
  });
});
