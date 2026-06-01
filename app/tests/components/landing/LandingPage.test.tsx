import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { LandingPage } from "@/components/landing/LandingPage";

it("shows Spanish landing content and owner entry actions", () => {
  render(<LandingPage locale="es" />);

  expect(screen.getByText("Tarjeta de lealtad")).toBeInTheDocument();
  expect(screen.getByText("Tu café favorito")).toBeInTheDocument();
  expect(screen.getByText("Tu próximo café va por la casa")).toBeInTheDocument();
  expect(screen.getByText("7 de 10 visitas")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Registrarse" })).toHaveAttribute(
    "href",
    "/registro",
  );
  expect(screen.getByRole("link", { name: "Ingresar" })).toHaveAttribute(
    "href",
    "/ingresar",
  );
});

it("shows English landing content and owner entry actions", () => {
  render(<LandingPage locale="en" />);

  expect(screen.getByText("Loyalty card")).toBeInTheDocument();
  expect(screen.getByText("Your favorite coffee shop")).toBeInTheDocument();
  expect(screen.getByText("Your next coffee is on us")).toBeInTheDocument();
  expect(screen.getByText("7 of 10 visits")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute(
    "href",
    "/registro",
  );
  expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
    "href",
    "/ingresar",
  );
});
