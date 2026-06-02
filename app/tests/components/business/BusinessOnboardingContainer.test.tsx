import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const { router } = vi.hoisted(() => ({
  router: {
    replace: vi.fn(),
  },
}));

vi.mock("next/router", () => ({
  useRouter: () => router,
}));

vi.mock("@/components/business/BusinessSettingsForm", () => ({
  BusinessSettingsForm: ({ onSubmit }: {
    onSubmit: (values: Record<string, unknown>) => Promise<void>;
  }) => (
    <button onClick={() => void onSubmit({ name: "Negocio E2E" })} type="button">
      Crear negocio
    </button>
  ),
}));

import { BusinessOnboardingContainer } from "@/containers/business/BusinessOnboardingContainer";

beforeEach(() => {
  router.replace.mockReset();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
});

it("redirects a configured owner to the dashboard", async () => {
  render(<BusinessOnboardingContainer />);

  await userEvent.click(screen.getByRole("button", { name: "Crear negocio" }));

  expect(router.replace).toHaveBeenCalledWith("/panel");
});
