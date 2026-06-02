import { expect, test } from "@playwright/test";

import { registerCustomer } from "./helpers";

test("registers from the business QR URL, retrieves OTP and opens the card", async ({ page }) => {
  await registerCustomer(page, `customer.${Date.now()}.e2e@example.com`);

  await expect(page.getByText("Cafe gratis")).toBeVisible();
  await expect(page.getByLabel("Sello pendiente")).toHaveCount(3);
});
