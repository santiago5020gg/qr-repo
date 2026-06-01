import { render, screen } from "@testing-library/react";
import { TextField } from "@/components/ui/TextField";
import { expect, it } from "vitest";

it("associates the label and error with the input", () => {
  render(<TextField error="Campo requerido" label="Correo" />);

  const input = screen.getByRole("textbox", { name: "Correo" });
  const error = screen.getByText("Campo requerido");

  expect(input).toHaveAttribute("aria-describedby", error.id);
  expect(input).toHaveAttribute("aria-invalid", "true");
});

it("keeps consumer descriptions when associating an error", () => {
  render(
    <>
      <p id="email-help">Usa tu correo principal</p>
      <TextField
        aria-describedby="email-help"
        aria-invalid={false}
        error="Campo requerido"
        label="Correo"
      />
    </>,
  );

  const input = screen.getByRole("textbox", { name: "Correo" });
  const error = screen.getByText("Campo requerido");

  expect(input).toHaveAttribute("aria-describedby", `email-help ${error.id}`);
  expect(input).toHaveAttribute("aria-invalid", "true");
});

it("preserves native aria-invalid when there is no error", () => {
  render(<TextField aria-invalid="grammar" label="Correo" />);

  expect(screen.getByRole("textbox", { name: "Correo" })).toHaveAttribute(
    "aria-invalid",
    "grammar",
  );
});
