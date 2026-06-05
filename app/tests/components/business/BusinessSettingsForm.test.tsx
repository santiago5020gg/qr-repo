import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { BusinessSettingsForm } from "@/components/business/BusinessSettingsForm";

it("disables creation when instagram is invalid and shows the exact message", async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();
  const onUploadLogo = vi.fn();

  render(
    <BusinessSettingsForm
      mode="onboarding"
      loading={false}
      onSubmit={onSubmit}
      onUploadLogo={onUploadLogo}
      values={{
        address: "",
        contactEmail: "",
        instagram: "instagram no valido",
        logoUrl: null,
        name: "Cafe",
        phoneCountryCode: "",
        phoneNumber: "",
        primaryColor: "#111111",
        requiredStamps: 8,
        rewardText: "",
      }}
    />,
  );

  await user.click(screen.getByRole("button", { name: "Siguiente" }));

  expect(screen.getByText("Instagram no válido")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Crear negocio" })).toBeDisabled();

  await user.click(screen.getByRole("button", { name: "Crear negocio" }));

  expect(onSubmit).not.toHaveBeenCalled();
  expect(onUploadLogo).not.toHaveBeenCalled();
});

it("advances from identity to program step in onboarding mode", async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();
  const onUploadLogo = vi.fn();

  render(
    <BusinessSettingsForm
      mode="onboarding"
      loading={false}
      onSubmit={onSubmit}
      onUploadLogo={onUploadLogo}
      values={{
        address: "Street 1",
        contactEmail: "owner@example.com",
        instagram: "@cafe.pa",
        logoUrl: null,
        name: "Cafe",
        phoneCountryCode: "+57",
        phoneNumber: "3001234567",
        primaryColor: "#111111",
        requiredStamps: 8,
        rewardText: "Gratis",
      }}
    />,
  );

  expect(screen.getByRole("button", { name: "Siguiente" })).toBeEnabled();

  await user.click(screen.getByRole("button", { name: "Siguiente" }));

  expect(screen.getByRole("button", { name: "Crear negocio" })).toBeEnabled();
});

it("uses a country dropdown with flags for the business phone code", async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(
    <BusinessSettingsForm
      mode="settings"
      loading={false}
      onSubmit={onSubmit}
      onUploadLogo={vi.fn()}
      values={{
        address: "Street 1",
        contactEmail: "owner@example.com",
        instagram: "@cafe.pa",
        logoUrl: null,
        name: "Cafe",
        phoneCountryCode: "+507",
        phoneNumber: "60000000",
        primaryColor: "#111111",
        requiredStamps: 8,
        rewardText: "Gratis",
      }}
    />,
  );

  const countryCode = screen.getByRole("combobox", { name: "Código de país" });
  expect(countryCode).toHaveTextContent("Panamá +507");
  expect(screen.getByTitle("Bandera de Panamá")).toBeVisible();
  await user.click(countryCode);
  expect(screen.getByRole("option", { name: "Colombia +57" })).toBeInTheDocument();
  expect(screen.getByTitle("Bandera de Colombia")).toBeVisible();

  await user.click(screen.getByRole("option", { name: "México +52" }));
  await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({ phoneCountryCode: "+52" }),
  );
});

it("shows a logo upload error", async () => {
  const user = userEvent.setup();

  render(
    <BusinessSettingsForm
      mode="onboarding"
      loading={false}
      onSubmit={vi.fn()}
      onUploadLogo={vi.fn().mockRejectedValue(new Error("El logo supera 2 MB"))}
      values={{
        address: "",
        contactEmail: "",
        instagram: "",
        logoUrl: null,
        name: "",
        phoneCountryCode: "",
        phoneNumber: "",
        primaryColor: "#111111",
        requiredStamps: 8,
        rewardText: "",
      }}
    />,
  );

  await user.upload(
    screen.getByLabelText("Logo"),
    new File(["logo"], "logo.png", { type: "image/png" }),
  );

  await waitFor(() => {
    expect(screen.getByRole("alert")).toHaveTextContent("El logo supera 2 MB");
  });
});
