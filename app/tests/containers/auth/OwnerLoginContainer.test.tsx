import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const replace = vi.fn();

vi.mock("next/router", () => ({
  useRouter: () => ({
    replace,
  }),
}));

import { OwnerLoginContainer } from "@/containers/auth/OwnerLoginContainer";

beforeEach(() => {
  replace.mockReset();
  vi.stubGlobal("fetch", vi.fn());
});

it("submits login credentials and redirects to the panel when configured", async () => {
  const user = userEvent.setup();

  vi.mocked(fetch).mockResolvedValueOnce({
    json: async () => ({
      businessConfigured: true,
      owner: { email: "admin@example.com", id: "owner_1", locale: "en" },
    }),
    ok: true,
  } as Response);

  render(<OwnerLoginContainer locale="en" />);

  await user.type(screen.getByRole("textbox", { name: "Email" }), "admin@example.com");
  await user.type(screen.getByLabelText("Password"), "supersecret");
  await user.click(screen.getByRole("button", { name: "Log in" }));

  await waitFor(() => {
    expect(fetch).toHaveBeenCalledWith(
      "/api/auth/owner/login",
      expect.objectContaining({
        body: JSON.stringify({
          email: "admin@example.com",
          password: "supersecret",
        }),
        method: "POST",
      }),
    );
  });

  expect(replace).toHaveBeenCalledWith("/panel");
});

it("shows a localized invalid-credentials error on login failure", async () => {
  const user = userEvent.setup();

  vi.mocked(fetch).mockResolvedValueOnce({
    json: async () => ({
      message: "Invalid email or password",
    }),
    ok: false,
    status: 401,
  } as Response);

  render(<OwnerLoginContainer locale="es" />);

  await user.type(screen.getByRole("textbox", { name: "Correo" }), "admin@example.com");
  await user.type(screen.getByLabelText("Contrase\u00f1a"), "wrong-password");
  await user.click(screen.getByRole("button", { name: "Ingresar" }));

  await waitFor(() => {
    expect(screen.getByRole("alert")).toHaveTextContent("Correo o contrase\u00f1a inv\u00e1lidos");
  });
  expect(screen.queryByText("Invalid email or password")).not.toBeInTheDocument();
  expect(replace).not.toHaveBeenCalled();
});

it("falls back to the localized generic sign-in error for unknown responses", async () => {
  const user = userEvent.setup();

  vi.mocked(fetch).mockResolvedValueOnce({
    json: async () => ({
      message: "Unexpected failure",
    }),
    ok: false,
    status: 500,
  } as Response);

  render(<OwnerLoginContainer locale="en" />);

  await user.type(screen.getByRole("textbox", { name: "Email" }), "admin@example.com");
  await user.type(screen.getByLabelText("Password"), "supersecret");
  await user.click(screen.getByRole("button", { name: "Log in" }));

  await waitFor(() => {
    expect(screen.getByRole("alert")).toHaveTextContent("Unable to sign in");
  });
  expect(screen.queryByText("Unexpected failure")).not.toBeInTheDocument();
  expect(replace).not.toHaveBeenCalled();
});
