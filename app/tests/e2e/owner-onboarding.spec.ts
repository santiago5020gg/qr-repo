import { expect, test } from "@playwright/test";

test("registers an owner, blocks invalid Instagram and creates a business", async ({ page }) => {
  await page.goto("/registro");
  const email = `owner.${Date.now()}.e2e@example.com`;
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña", { exact: true }).fill("Owner123!");
  await page.getByLabel("Confirmar contraseña").fill("Owner123!");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page).toHaveURL(/\/configurar-negocio/);

  await page.getByLabel("Nombre del negocio").fill("Negocio Navegador E2E");
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByLabel("Correo de contacto").fill(email);
  await page.getByLabel("Teléfono").fill("63333333");
  await page.getByLabel("Instagram").fill("perfil invalido");
  await page.getByLabel("Premio").fill("Cafe navegador");
  await page.getByLabel("Dirección").fill("Calle Navegador");
  await expect(page.getByText("Instagram no válido")).toBeVisible();
  await expect(page.getByRole("button", { name: "Crear negocio" })).toBeDisabled();

  await page.getByLabel("Instagram").fill("@negocio.e2e");
  await page.getByRole("button", { name: "Crear negocio" }).click();
  await expect(page).toHaveURL(/\/panel(?:\/)?$/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});
