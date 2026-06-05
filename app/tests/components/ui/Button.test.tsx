import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/Button";
import { expect, it } from "vitest";

it("disables the button while loading", () => {
  render(<Button loading>Guardar</Button>);
  expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();
});

it("preserves the loading aria-busy state when native props try to override it", () => {
  render(
    <Button aria-busy={false} loading>
      Guardar
    </Button>,
  );
  expect(screen.getByRole("button", { name: "Guardar" })).toHaveAttribute(
    "aria-busy",
    "true",
  );
});

it("uses a provided brand color for primary buttons", () => {
  render(<Button brandColor="#123456">Guardar</Button>);

  expect(screen.getByRole("button", { name: "Guardar" })).toHaveStyle({
    backgroundColor: "#123456",
  });
});
