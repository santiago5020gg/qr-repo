import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { CustomersPage } from "@/components/customers/CustomersPage";

it("renders filters and opens a customer detail", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(
    <CustomersPage
      items={[{
        birthDate: "1990-04-12",
        currentStamps: 2,
        email: "santiago@example.com",
        fullName: "Santiago Restrepo Burgos",
        lastVisitAt: "2026-06-01T10:00:00.000Z",
        membershipId: "membership_1",
        phone: "+507 60001234",
        requiredStamps: 8,
        totalVisits: 3,
      }]}
      locale="es"
      onMonthChange={() => undefined}
      onPageChange={() => undefined}
      onQueryChange={() => undefined}
      onSelect={onSelect}
      page={1}
      total={1}
    />,
  );

  expect(screen.getByLabelText("Buscar por nombre, teléfono o correo")).toBeVisible();
  await user.click(screen.getAllByText("Santiago Restrepo Burgos")[0]);
  expect(onSelect).toHaveBeenCalledWith("membership_1");
});
