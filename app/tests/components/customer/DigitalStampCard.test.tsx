import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DigitalStampCard } from "@/components/customer/DigitalStampCard";

describe("digital stamp card", () => {
  it("shows progress, personal QR value and an empty activity state", () => {
    render(
      <DigitalStampCard
        activity={[]}
        activityPagination={{ page: 1, pageSize: 30, total: 0, totalPages: 0 }}
        businessName="Cafe Central"
        currentStamps={0}
        locale="es"
        primaryColor="#8B5CF6"
        qrValue="membership-token"
        requiredStamps={8}
        rewardText="Un cafe gratis"
      />,
    );

    expect(screen.getByText("0 de 8 sellos")).toBeVisible();
    expect(screen.getByText("membership-token")).toBeVisible();
    expect(screen.getByText("Aún no tienes actividad.")).toBeVisible();
    expect(screen.getAllByLabelText(/Sello pendiente/)).toHaveLength(8);
  });

  it("shows recent activity with local date, labels, and pagination", async () => {
    const user = userEvent.setup();
    const onNextActivityPage = vi.fn();
    const onPreviousActivityPage = vi.fn();

    render(
      <DigitalStampCard
        activity={[
          { id: "add_1", occurredAt: "2026-06-04T14:52:00", type: "STAMP_ADDED" },
          { id: "reward_1", occurredAt: "2026-06-04T14:51:00", type: "REWARD_DELIVERED" },
        ]}
        activityPagination={{ page: 2, pageSize: 30, total: 61, totalPages: 3 }}
        businessName="Cafe Central"
        currentStamps={3}
        locale="es"
        onNextActivityPage={onNextActivityPage}
        onPreviousActivityPage={onPreviousActivityPage}
        primaryColor="#8B5CF6"
        qrValue="membership-token"
        requiredStamps={8}
        rewardText="Un cafe gratis"
      />,
    );

    expect(screen.getByRole("heading", { name: "Actividad reciente" })).toBeVisible();
    expect(screen.getByText(/04\/06\/2026, 14:52 · Sello agregado/)).toBeVisible();
    expect(screen.getByText(/04\/06\/2026, 14:51 · Recompensa dada/)).toBeVisible();
    expect(screen.getByText("Página 2 de 3")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Anterior" }));
    await user.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(onPreviousActivityPage).toHaveBeenCalledTimes(1);
    expect(onNextActivityPage).toHaveBeenCalledTimes(1);
  });
});
