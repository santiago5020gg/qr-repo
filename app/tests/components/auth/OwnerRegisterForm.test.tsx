import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { OwnerRegisterForm } from "@/components/auth/OwnerRegisterForm";

it("disables registration when the confirmation does not match", async () => {
  const onSubmit = vi.fn();
  const user = userEvent.setup();

  render(<OwnerRegisterForm locale="es" onSubmit={onSubmit} />);

  await user.type(screen.getByRole("textbox", { name: "Correo" }), "admin@example.com");
  await user.type(screen.getByLabelText("Contraseña"), "supersecret");
  await user.type(screen.getByLabelText("Confirmar contraseña"), "wrongsecret");

  expect(screen.getByText("Las contraseñas no coinciden")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Crear cuenta" })).toBeDisabled();

  await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

  expect(onSubmit).not.toHaveBeenCalled();
});

it("submits the registration values when the form is valid", async () => {
  const onSubmit = vi.fn();
  const user = userEvent.setup();

  render(<OwnerRegisterForm locale="en" onSubmit={onSubmit} />);

  await user.type(screen.getByRole("textbox", { name: "Email" }), "admin@example.com");
  await user.type(screen.getByLabelText("Password"), "supersecret");
  await user.type(screen.getByLabelText("Confirm password"), "supersecret");

  expect(screen.getByRole("button", { name: "Create account" })).toBeEnabled();

  await user.click(screen.getByRole("button", { name: "Create account" }));

  expect(onSubmit).toHaveBeenCalledWith({
    confirmPassword: "supersecret",
    email: "admin@example.com",
    password: "supersecret",
  });
});

it("preserves the form while loading and error props change", async () => {
  const onSubmit = vi.fn();
  const user = userEvent.setup();

  const { rerender } = render(<OwnerRegisterForm locale="en" onSubmit={onSubmit} />);

  await user.type(screen.getByRole("textbox", { name: "Email" }), "admin@example.com");
  await user.type(screen.getByLabelText("Password"), "supersecret");
  await user.type(screen.getByLabelText("Confirm password"), "supersecret");

  rerender(
    <OwnerRegisterForm
      error="Email already registered"
      locale="en"
      loading
      onSubmit={onSubmit}
    />,
  );

  expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("admin@example.com");
  expect(screen.getByLabelText("Password")).toHaveValue("supersecret");
  expect(screen.getByLabelText("Confirm password")).toHaveValue("supersecret");
  expect(screen.getByRole("alert")).toHaveTextContent("Email already registered");
  expect(screen.getByRole("button", { name: "Create account" })).toBeDisabled();
});
