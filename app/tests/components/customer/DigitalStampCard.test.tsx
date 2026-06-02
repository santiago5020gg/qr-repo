import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DigitalStampCard } from "@/components/customer/DigitalStampCard";

describe("digital stamp card", () => {
  it("shows progress, personal QR value and an empty activity state", () => {
    render(
      <DigitalStampCard
        activity={[]}
        businessName="Café Central"
        currentStamps={0}
        locale="es"
        primaryColor="#8B5CF6"
        qrValue="membership-token"
        requiredStamps={8}
        rewardText="Un café gratis"
      />,
    );

    expect(screen.getByText("0 de 8 sellos")).toBeVisible();
    expect(screen.getByText("membership-token")).toBeVisible();
    expect(screen.getByText("Aún no tienes actividad.")).toBeVisible();
    expect(screen.getAllByLabelText(/Sello pendiente/)).toHaveLength(8);
  });
});
