import { expect, type Page } from "@playwright/test";

export async function loginOwner(page: Page) {
  await page.goto("/ingresar");
  await page.getByLabel("Correo").fill("owner.e2e@example.com");
  await page.getByLabel("Contraseña").fill("Owner123!");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/panel(?:\/)?$/);
}

export async function registerCustomer(page: Page, email: string) {
  await page.goto("/unirme/business-e2e-token");
  await page.getByLabel("Nombre completo").fill("Cliente Navegador E2E");
  await page.getByLabel("Código de país").fill("+507");
  await page.getByLabel("Teléfono").fill("62222222");
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Año").selectOption("1990");
  await page.getByLabel("Mes").selectOption("5");
  await page.getByLabel("Día").selectOption("20");
  await expect(page.getByRole("button", { name: "Registrarme y obtener mi tarjeta" })).toBeDisabled();
  await page.getByLabel(/Acepto el tratamiento/).check();
  await page.getByRole("button", { name: "Registrarme y obtener mi tarjeta" }).click();
  await expect(page).toHaveURL(/\/cliente\/verificar/);

  const mailbox = await page.request.get(`/api/test/mailbox?email=${encodeURIComponent(email)}`);
  expect(mailbox.ok()).toBe(true);
  const { code } = await mailbox.json() as { code: string };
  await page.getByLabel("Código OTP").fill(code);
  await page.getByRole("button", { name: "Verificar y abrir tarjeta" }).click();
  await expect(page).toHaveURL(/\/cliente\/tarjeta\//);

  return page.url();
}

export async function expectNoHorizontalOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => (
    document.documentElement.scrollWidth <= document.documentElement.clientWidth
  ))).toBe(true);
}
