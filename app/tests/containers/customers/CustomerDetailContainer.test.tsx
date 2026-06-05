import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

const { useCustomerDetail } = vi.hoisted(() => ({ useCustomerDetail: vi.fn() }));

vi.mock("@/hooks/useCustomerDetail", () => ({ useCustomerDetail }));
vi.mock("@/containers/stamps/StampEditorContainer", () => ({
  StampEditorContainer: ({ primaryColor }: { primaryColor?: string }) => (
    <div>Editor {primaryColor}</div>
  ),
}));

import { CustomerDetailContainer } from "@/containers/customers/CustomerDetailContainer";

const customer = {
  activity: [],
  activityPagination: { page: 1, pageSize: 30 as const, total: 61, totalPages: 3 },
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

it("loads the selected activity page and navigates to the next page", async () => {
  const user = userEvent.setup();
  useCustomerDetail.mockReturnValue({ data: { customer }, error: undefined, isLoading: false });
  render(<CustomerDetailContainer membershipId="membership_1" onClose={() => undefined} />);

  expect(useCustomerDetail).toHaveBeenLastCalledWith("membership_1", 1);
  await user.click(screen.getByRole("button", { name: "Siguiente" }));
  expect(useCustomerDetail).toHaveBeenLastCalledWith("membership_1", 2);
});

it("resets the activity page when the membership changes", async () => {
  const user = userEvent.setup();
  useCustomerDetail.mockReturnValue({ data: { customer }, error: undefined, isLoading: false });
  const { rerender } = render(
    <CustomerDetailContainer membershipId="membership_1" onClose={() => undefined} />,
  );

  await user.click(screen.getByRole("button", { name: "Siguiente" }));
  expect(useCustomerDetail).toHaveBeenLastCalledWith("membership_1", 2);

  rerender(<CustomerDetailContainer membershipId="membership_2" onClose={() => undefined} />);
  expect(useCustomerDetail).toHaveBeenLastCalledWith("membership_2", 1);
});

it("passes the business primary color into the stamp editor", () => {
  useCustomerDetail.mockReturnValue({ data: { customer }, error: undefined, isLoading: false });

  render(
    <CustomerDetailContainer
      membershipId="membership_1"
      onClose={() => undefined}
      primaryColor="#123456"
    />,
  );

  expect(screen.getByText("Editor #123456")).toBeVisible();
});
