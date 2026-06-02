import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { CustomerDetailDialog } from "@/components/customers/CustomerDetailDialog";
import type { CustomerDetail } from "@/server/customers/customerQueryService";

const customer: CustomerDetail = {
  activity: [
    { id: "stamp-add", occurredAt: "2026-06-01T10:05:00", type: "STAMP_ADDED" },
    { id: "stamp-remove", occurredAt: "2026-05-31T09:04:00", type: "STAMP_REMOVED" },
    { id: "reward", occurredAt: "2026-05-30T08:03:00", type: "REWARD_DELIVERED" },
  ],
  activityPagination: {
    page: 2,
    pageSize: 30,
    total: 61,
    totalPages: 3,
  },
  birthDate: "1990-04-12",
  currentStamps: 2,
  email: "santiago@example.com",
  fullName: "Santiago Restrepo Burgos",
  lastVisitAt: "2026-06-01T10:05:00",
  membershipId: "membership_1",
  phone: "+507 60001234",
  requiredStamps: 8,
  totalVisits: 3,
};

it("renders readable activity labels with local date and time", () => {
  render(
    <CustomerDetailDialog
      customer={customer}
      editor={<div>Editor</div>}
      onClose={() => undefined}
      onNextPage={() => undefined}
      onPreviousPage={() => undefined}
    />,
  );

  expect(screen.getByText(/01\/06\/2026, 10:05 · Sello agregado/)).toBeVisible();
  expect(screen.getByText(/31\/05\/2026, 09:04 · Sello quitado/)).toBeVisible();
  expect(screen.getByText(/30\/05\/2026, 08:03 · Recompensa dada/)).toBeVisible();
});

it("renders the empty activity state", () => {
  render(
    <CustomerDetailDialog
      customer={{
        ...customer,
        activity: [],
        activityPagination: { page: 1, pageSize: 30, total: 0, totalPages: 0 },
      }}
      editor={<div>Editor</div>}
      onClose={() => undefined}
      onNextPage={() => undefined}
      onPreviousPage={() => undefined}
    />,
  );

  expect(screen.getByText("No hay actividad reciente.")).toBeVisible();
});

it("renders pagination state and invokes pagination callbacks", async () => {
  const user = userEvent.setup();
  const onNextPage = vi.fn();
  const onPreviousPage = vi.fn();
  const { rerender } = render(
    <CustomerDetailDialog
      customer={customer}
      editor={<div>Editor</div>}
      onClose={() => undefined}
      onNextPage={onNextPage}
      onPreviousPage={onPreviousPage}
    />,
  );

  expect(screen.getByText("Página 2 de 3")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Anterior" }));
  await user.click(screen.getByRole("button", { name: "Siguiente" }));
  expect(onPreviousPage).toHaveBeenCalledTimes(1);
  expect(onNextPage).toHaveBeenCalledTimes(1);

  rerender(
    <CustomerDetailDialog
      customer={{ ...customer, activityPagination: { ...customer.activityPagination, page: 1 } }}
      editor={<div>Editor</div>}
      onClose={() => undefined}
      onNextPage={onNextPage}
      onPreviousPage={onPreviousPage}
    />,
  );
  expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();

  rerender(
    <CustomerDetailDialog
      customer={{ ...customer, activityPagination: { ...customer.activityPagination, page: 3 } }}
      editor={<div>Editor</div>}
      onClose={() => undefined}
      onNextPage={onNextPage}
      onPreviousPage={onPreviousPage}
    />,
  );
  expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled();
});
