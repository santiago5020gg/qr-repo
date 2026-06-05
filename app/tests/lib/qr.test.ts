import QRCode from "qrcode";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Mock } from "vitest";

vi.mock("qrcode", () => ({
  default: {
    toDataURL: vi.fn(),
  },
}));

import {
  buildBusinessRegistrationUrl,
  buildMembershipQrUrl,
  createQrPngDataUrl,
} from "@/lib/qr";

describe("qr urls", () => {
  const toDataURLMock = QRCode.toDataURL as unknown as Mock;

  beforeEach(() => {
    toDataURLMock.mockReset();
  });

  it("builds public business registration urls", () => {
    expect(buildBusinessRegistrationUrl("abc", "https://app.example.com"))
      .toBe("https://app.example.com/unirme/abc");
  });

  it("builds owner-facing membership scanner urls", () => {
    expect(buildMembershipQrUrl("xyz", "https://app.example.com"))
      .toBe("https://app.example.com/panel/escanear?token=xyz");
  });

  it("passes a configured foreground color to generated qr pngs", async () => {
    toDataURLMock.mockResolvedValue("data:image/png;base64,qr");

    await createQrPngDataUrl("registration-url", null, "#123456");

    expect(QRCode.toDataURL).toHaveBeenCalledWith("registration-url", {
      color: {
        dark: "#123456",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "H",
      margin: 2,
      width: 720,
    });
  });
});
