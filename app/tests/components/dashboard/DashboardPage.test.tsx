import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { DashboardPage } from "@/components/dashboard/DashboardPage";

it("renders dashboard metrics and shortcuts", () => {
  render(
    <DashboardPage
      locale="es"
      metrics={{
        deliveredRewards: 1,
        totalCustomers: 2,
        totalStamps: 8,
        visitsThisWeek: 5,
        visitsToday: 3,
      }}
      primaryColor="#6366F1"
      program={{ requiredStamps: 8, rewardText: "Café gratis" }}
    />,
  );

  expect(screen.getByText("Clientes totales")).toBeVisible();
  expect(screen.getByText("Escanear QR de cliente")).toBeVisible();
  expect(screen.getByText("Ver mi QR de registro")).toBeVisible();
});

it("uses the business primary color for the primary quick action", () => {
  render(
    <DashboardPage
      locale="es"
      metrics={{
        deliveredRewards: 1,
        totalCustomers: 2,
        totalStamps: 8,
        visitsThisWeek: 5,
        visitsToday: 3,
      }}
      primaryColor="#123456"
      program={{ requiredStamps: 8, rewardText: "Cafe gratis" }}
    />,
  );

  expect(screen.getByRole("link", { name: "Escanear QR de cliente" })).toHaveStyle({
    backgroundColor: "#123456",
  });
});
