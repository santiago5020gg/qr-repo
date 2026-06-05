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
    const countryCode = screen.getByRole("combobox", { name: "Código de país" });
    expect(countryCode).toHaveTextContent("Panamá +507");
    expect(screen.getByTitle("Bandera de Panamá")).toBeVisible();
    await user.click(countryCode);
    expect(screen.getByRole("option", { name: "Estados Unidos +1" })).toBeInTheDocument();
    expect(screen.getByTitle("Bandera de Estados Unidos")).toBeVisible();
    await user.click(screen.getByRole("option", { name: "Colombia +57" }));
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
        phoneCountryCode: "+57",
      }),
    );
  });

  it("restores a local draft after the page remounts", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <CustomerRegistrationForm
        business={business}
        draftKey="join-business-token"
        locale="es"
        onSubmit={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText("Nombre completo"), "Ana Clienta");
    await user.type(screen.getByLabelText(/Tel.fono/), "60000000");
    await user.type(screen.getByLabelText(/Correo electr.nico/), "ana@example.com");
    await user.selectOptions(screen.getByLabelText(/A.o/), "1990");
    await user.selectOptions(screen.getByLabelText("Mes"), "5");
    await user.selectOptions(screen.getByLabelText(/D.a/), "20");
    await user.click(screen.getByLabelText(/Ley 81/));
    unmount();

    render(
      <CustomerRegistrationForm
        business={business}
        draftKey="join-business-token"
        locale="es"
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Ana Clienta");
    expect(screen.getByLabelText(/Tel.fono/)).toHaveValue("60000000");
    expect(screen.getByLabelText(/Correo electr.nico/)).toHaveValue("ana@example.com");
    expect(screen.getByLabelText(/A.o/)).toHaveValue("1990");
    expect(screen.getByLabelText("Mes")).toHaveValue("5");
    expect(screen.getByLabelText(/D.a/)).toHaveValue("20");
    expect(screen.getByLabelText(/Ley 81/)).toBeChecked();
  });
});
