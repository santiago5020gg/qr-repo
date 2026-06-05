import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("qrcode.react", () => ({
  QRCodeSVG: ({ fgColor, value }: { fgColor?: string; value: string }) => (
    <svg data-fg-color={fgColor} data-testid="registration-qr">
      <title>{value}</title>
    </svg>
  ),
}));

import { BusinessQrCard } from "@/components/business/BusinessQrCard";

it("renders the registration qr with the business primary color", () => {
  render(
    <BusinessQrCard
      businessName="Cafe Norte"
      downloadUrl="data:image/png;base64,test"
      primaryColor="#123456"
      qrValue="https://app.example.com/unirme/token"
    />,
  );

  expect(screen.getByTestId("registration-qr")).toHaveAttribute("data-fg-color", "#123456");
  expect(screen.getByRole("link", { name: "Descargar QR PNG" })).toHaveAttribute(
    "download",
    "Cafe Norte-registro-qr.png",
  );
});
