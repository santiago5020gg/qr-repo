import { translate } from "@/lib/i18n";
import { describe, expect, it } from "vitest";

describe("translate", () => {
  it("returns Spanish and English labels", () => {
    expect(translate("es", "nav.dashboard")).toBe("Dashboard");
    expect(translate("en", "nav.settings")).toBe("Settings");
  });

  it("preserves UTF-8 accents in Spanish labels", () => {
    expect(translate("es", "nav.qr")).toBe("Código QR");
    expect(translate("es", "nav.settings")).toBe("Configuración");
  });
});
