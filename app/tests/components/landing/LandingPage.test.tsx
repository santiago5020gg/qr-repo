import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { LandingPage } from "@/components/landing/LandingPage";

it("shows owner entry actions", () => {
  render(<LandingPage locale="es" />);

  expect(screen.getByRole("link", { name: "Registrarse" })).toHaveAttribute(
    "href",
    "/registro",
  );
  expect(screen.getByRole("link", { name: "Ingresar" })).toHaveAttribute(
    "href",
    "/ingresar",
  );
});
