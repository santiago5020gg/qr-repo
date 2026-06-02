import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CustomerRegistrationForm } from "@/components/customer/CustomerRegistrationForm";

const business = {
  logoUrl: null,
  name: "Café Central",
  primaryColor: "#8B5CF6",
  loyaltyProgram: {
    requiredStamps: 8,
    rewardText: "Un café gratis",
  },
};

describe("customer registration form", () => {
  it("requires consent and uses separate birth-date dropdowns", () => {
    render(
      <CustomerRegistrationForm
        business={business}
        locale="es"
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Año")).toBeVisible();
    expect(screen.getByLabelText("Mes")).toBeVisible();
    expect(screen.getByLabelText("Día")).toBeVisible();
    expect(
      screen.getByRole("button", {
        name: "Registrarme y obtener mi tarjeta",
      }),
    ).toBeDisabled();
  });

  it("submits valid registration data after accepting Law 81 consent", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <CustomerRegistrationForm
        business={business}
        locale="es"
        onSubmit={onSubmit}
      />,
    );

    await user.type(screen.getByLabelText("Nombre completo"), "Ana Clienta");
    await user.type(screen.getByLabelText("Código de país"), "+507");
    await user.type(screen.getByLabelText("Teléfono"), "60000000");
    await user.type(screen.getByLabelText("Correo electrónico"), "ana@example.com");
    await user.selectOptions(screen.getByLabelText("Año"), "1990");
    await user.selectOptions(screen.getByLabelText("Mes"), "5");
    await user.selectOptions(screen.getByLabelText("Día"), "20");
    await user.click(screen.getByLabelText(/Ley 81/));
    await user.click(
      screen.getByRole("button", {
        name: "Registrarme y obtener mi tarjeta",
      }),
    );

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        birthDay: 20,
        birthMonth: 5,
        birthYear: 1990,
        consent: true,
      }),
    );
  });
});
