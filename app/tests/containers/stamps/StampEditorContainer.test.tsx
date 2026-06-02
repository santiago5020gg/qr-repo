import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const mutateGlobal = vi.fn();

vi.mock("swr", () => ({
  default: (_key: unknown, _fetcher: unknown, options: { fallbackData: unknown }) => ({
    data: options.fallbackData,
    mutate: async (update: () => Promise<unknown>) => update(),
  }),
  useSWRConfig: () => ({ mutate: mutateGlobal }),
}));

import { StampEditorContainer } from "@/containers/stamps/StampEditorContainer";

beforeEach(() => {
  mutateGlobal.mockReset();
  mutateGlobal.mockResolvedValue(undefined);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    json: async () => ({ activeCycle: { currentStamps: 2 } }),
    ok: true,
  }));
});

it("revalidates array customer keys after a stamp mutation", async () => {
  const user = userEvent.setup();
  render(
    <StampEditorContainer
      membership={{
        currentStamps: 1,
        fullName: "Santiago Restrepo Burgos",
        membershipId: "membership_1",
        requiredStamps: 8,
      }}
    />,
  );

  await user.click(screen.getByRole("button", { name: "Agregar sello 2" }));
  await waitFor(() => expect(mutateGlobal).toHaveBeenCalled());
  const matches = mutateGlobal.mock.calls[0][0] as (key: unknown) => boolean;

  expect(matches(["/api/owner/customers", { month: "all", page: 1, query: "" }])).toBe(true);
  expect(matches(["/api/owner/customers", "membership_1"])).toBe(true);
  expect(matches("/api/owner/dashboard")).toBe(true);
});
