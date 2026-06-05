import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { CustomersPage } from "@/components/customers/CustomersPage";

const customer = {
  birthDate: "1990-04-12",
  currentStamps: 2,
  email: "santiago@example.com",
  fullName: "Santiago Restrepo Burgos",
  lastVisitAt: "2026-06-01T10:00:00.000Z",
  membershipId: "membership_1",
  phone: "+507 60001234",
  requiredStamps: 8,
  totalVisits: 3,
};

it("renders filters and opens a customer detail", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(
    <CustomersPage
      birthDay="all"
      birthMonth="all"
      items={[customer]}
      locale="es"
      onBirthDayChange={() => undefined}
      onBirthMonthChange={() => undefined}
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

it("renders birthday filters with day disabled until a month is selected", async () => {
  const user = userEvent.setup();
  const onBirthMonthChange = vi.fn();
  const onBirthDayChange = vi.fn();
  render(
    <CustomersPage
      birthDay="all"
      birthMonth="all"
      items={[customer]}
      locale="es"
      onBirthDayChange={onBirthDayChange}
      onBirthMonthChange={onBirthMonthChange}
      onMonthChange={() => undefined}
      onPageChange={() => undefined}
      onQueryChange={() => undefined}
      onSelect={() => undefined}
      page={1}
      total={1}
    />,
  );

  const month = screen.getByLabelText("Mes de cumpleaños");
  const day = screen.getByLabelText("Día de cumpleaños");

  expect(month).toHaveDisplayValue("Seleccione");
  expect(day).toHaveDisplayValue("Seleccione");
  expect(day).toBeDisabled();

  await user.selectOptions(month, "4");

  expect(onBirthMonthChange).toHaveBeenCalledWith("4");
});

it("enables birthday day filter when a birthday month is selected", () => {
  render(
    <CustomersPage
      birthDay="12"
      birthMonth="4"
      items={[customer]}
      locale="es"
      onBirthDayChange={() => undefined}
      onBirthMonthChange={() => undefined}
      onMonthChange={() => undefined}
      onPageChange={() => undefined}
      onQueryChange={() => undefined}
      onSelect={() => undefined}
      page={1}
      total={1}
    />,
  );

  const day = screen.getByLabelText("Día de cumpleaños");

  expect(day).toBeEnabled();
  expect(day).toHaveDisplayValue("12");
});
