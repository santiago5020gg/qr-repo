import { translate } from "@/lib/i18n";
import { describe, expect, it } from "vitest";

describe("translate", () => {
  it("returns Spanish and English labels", () => {
    expect(translate("es", "nav.dashboard")).toBe("Dashboard");
    expect(translate("en", "nav.settings")).toBe("Settings");
  });
});
