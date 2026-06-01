import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const replace = vi.fn();

vi.mock("next/router", () => ({
  useRouter: () => ({
    replace,
  }),
}));

import { OwnerRegisterContainer } from "@/containers/auth/OwnerRegisterContainer";

beforeEach(() => {
  replace.mockReset();
  vi.stubGlobal("fetch", vi.fn());
});

it("sends the registration locale and redirects by business configuration", async () => {
  const user = userEvent.setup();

  vi.mocked(fetch).mockResolvedValueOnce({
    json: async () => ({
      businessConfigured: false,
      owner: { email: "admin@example.com", id: "owner_1", locale: "es" },
    }),
    ok: true,
  } as Response);

  render(<OwnerRegisterContainer locale="es" />);

  await user.type(screen.getByRole("textbox", { name: "Correo" }), "admin@example.com");
  await user.type(screen.getByLabelText("Contrase\u00f1a"), "supersecret");
  await user.type(screen.getByLabelText("Confirmar contrase\u00f1a"), "supersecret");
  await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

  await waitFor(() => {
    expect(fetch).toHaveBeenCalledWith(
      "/api/auth/owner/register",
      expect.objectContaining({
        body: JSON.stringify({
          email: "admin@example.com",
          locale: "es",
          password: "supersecret",
        }),
        method: "POST",
      }),
    );
  });

  expect(replace).toHaveBeenCalledWith("/configurar-negocio");
});
