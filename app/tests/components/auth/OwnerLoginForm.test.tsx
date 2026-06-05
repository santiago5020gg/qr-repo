import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { OwnerLoginForm } from "@/components/auth/OwnerLoginForm";

it("renders the owner login form on the warm branded surface", () => {
  render(<OwnerLoginForm locale="es" onSubmit={vi.fn()} />);

  expect(screen.getByRole("form", { name: "Ingreso de dueno" })).toHaveClass("bg-white/90");
});

it("disables login when the email is invalid", async () => {
  const onSubmit = vi.fn();
  const user = userEvent.setup();

  render(<OwnerLoginForm locale="es" onSubmit={onSubmit} />);

  await user.type(screen.getByRole("textbox", { name: "Correo" }), "admin");
  await user.type(screen.getByLabelText("Contraseña"), "supersecret");

  expect(screen.getByText("Ingresa un correo válido")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Ingresar" })).toBeDisabled();

  await user.click(screen.getByRole("button", { name: "Ingresar" }));

  expect(onSubmit).not.toHaveBeenCalled();
});

it("shows the password required error after blur on an empty password", async () => {
  const onSubmit = vi.fn();
  const user = userEvent.setup();

  render(<OwnerLoginForm locale="en" onSubmit={onSubmit} />);

  await user.type(screen.getByRole("textbox", { name: "Email" }), "admin@example.com");
  await user.click(screen.getByLabelText("Password"));
  await user.tab();

  expect(screen.getByText("Enter your password")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled();
});

it("shows the password required error when submitting an empty password", async () => {
  const onSubmit = vi.fn();
  const user = userEvent.setup();

  render(<OwnerLoginForm locale="es" onSubmit={onSubmit} />);

  await user.type(screen.getByRole("textbox", { name: "Correo" }), "admin@example.com");
  await user.click(screen.getByRole("button", { name: "Ingresar" }));

  expect(screen.getByText("Ingresa tu contrase\u00f1a")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

it("submits the login values when the form is valid", async () => {
  const onSubmit = vi.fn();
  const user = userEvent.setup();

  render(<OwnerLoginForm locale="en" onSubmit={onSubmit} />);

  await user.type(screen.getByRole("textbox", { name: "Email" }), "admin@example.com");
  await user.type(screen.getByLabelText("Password"), "supersecret");

  expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled();

  await user.click(screen.getByRole("button", { name: "Log in" }));

  expect(onSubmit).toHaveBeenCalledWith({
    email: "admin@example.com",
    password: "supersecret",
  });
});

it("preserves the form while loading and error props change", async () => {
  const onSubmit = vi.fn();
  const user = userEvent.setup();

  const { rerender } = render(<OwnerLoginForm locale="en" onSubmit={onSubmit} />);

  await user.type(screen.getByRole("textbox", { name: "Email" }), "admin@example.com");
  await user.type(screen.getByLabelText("Password"), "supersecret");

  rerender(
    <OwnerLoginForm error="Invalid email or password" locale="en" loading onSubmit={onSubmit} />,
  );

  expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("admin@example.com");
  expect(screen.getByLabelText("Password")).toHaveValue("supersecret");
  expect(screen.getByRole("alert")).toHaveTextContent("Invalid email or password");
  expect(screen.getByRole("button", { name: "Log in" })).toBeDisabled();
});
