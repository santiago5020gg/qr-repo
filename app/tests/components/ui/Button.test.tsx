import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/Button";
import { expect, it } from "vitest";

it("disables the button while loading", () => {
  render(<Button loading>Guardar</Button>);
  expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();
});
