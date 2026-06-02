import { expect, test } from "@playwright/test";

import { loginOwner } from "./helpers";

test("persists locale changes and blocks an invalid Instagram update", async ({ page }) => {
  await loginOwner(page);
  await page.goto("/panel/ajustes");
  await page.getByRole("button", { name: "Inglés" }).click();
  await expect(page.getByRole("link", { name: "Settings" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("link", { name: "Settings" })).toBeVisible();

  await page.getByLabel("Instagram").fill("perfil invalido");
  await expect(page.getByText("Instagram no válido")).toBeVisible();
  await expect(page.getByRole("button", { name: "Guardar cambios" })).toBeDisabled();
  await page.getByLabel("Instagram").fill("@loyalty.e2e");
  await page.getByLabel("Dirección").fill("Calle E2E actualizada");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByLabel("Dirección")).toHaveValue("Calle E2E actualizada");
});
