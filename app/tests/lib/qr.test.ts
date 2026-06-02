import { describe, expect, it } from "vitest";

import {
  buildBusinessRegistrationUrl,
  buildMembershipQrUrl,
} from "@/lib/qr";

describe("qr urls", () => {
  it("builds public business registration urls", () => {
    expect(buildBusinessRegistrationUrl("abc", "https://app.example.com"))
      .toBe("https://app.example.com/unirme/abc");
  });

  it("builds owner-facing membership scanner urls", () => {
    expect(buildMembershipQrUrl("xyz", "https://app.example.com"))
      .toBe("https://app.example.com/panel/escanear?token=xyz");
  });
});
