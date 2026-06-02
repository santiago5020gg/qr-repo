import { expect, test } from "@playwright/test";
import { Pool } from "pg";

import { loginOwner } from "./helpers";

test("uses manual lookup, confirms removal and rolls over a completed reward", async ({ page }) => {
  await loginOwner(page);
  await page.goto("/panel/escanear");
  await page.getByRole("button", { name: "Iniciar cámara" }).click();
  await page.getByLabel("Buscar por nombre, teléfono o correo").fill("customer.e2e@example.com");
  await expect(page.getByRole("heading", { name: "Cliente E2E" })).toBeVisible();

  await page.getByRole("button", { name: "Agregar sello 1" }).click();
  await expect(page.getByText("1 de 3 sellos")).toBeVisible();
  await page.getByRole("button", { name: "Quitar sello 1" }).click();
  await expect(page.getByRole("dialog", { name: "Confirmar eliminación" })).toBeVisible();
  await page.getByRole("button", { name: "Quitar sello", exact: true }).click();
  await expect(page.getByText("0 de 3 sellos")).toBeVisible();

  await page.getByRole("button", { name: "Agregar sello 1" }).click();
  await page.getByRole("button", { name: "Agregar sello 2" }).click();
  await page.getByRole("button", { name: "Agregar sello 3" }).click();
  await expect(page.getByText("0 de 3 sellos")).toBeVisible();

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    await expect.poll(async () => {
      const result = await pool.query<{ count: number }>(`
        SELECT COUNT(*)::int AS count
        FROM "RewardEvent" reward
        JOIN "StampCycle" cycle ON cycle.id = reward."cycleId"
        JOIN "Membership" membership ON membership.id = cycle."membershipId"
        WHERE membership."qrToken" = $1
      `, ["membership-e2e-token"]);
      return result.rows[0].count;
    }).toBe(1);
    await expect.poll(async () => {
      const result = await pool.query<{ count: number }>(`
        SELECT COUNT(*)::int AS count
        FROM "Notification" notification
        JOIN "Customer" customer ON customer.id = notification."customerId"
        WHERE customer.email = $1
          AND notification.status = 'SENT'
          AND notification.type = 'REWARD_COMPLETED'
      `, ["customer.e2e@example.com"]);
      return result.rows[0].count;
    }).toBe(1);
    await expect.poll(async () => {
      const result = await pool.query<{ count: number }>(`
        SELECT COUNT(*)::int AS count
        FROM "StampCycle" cycle
        JOIN "Membership" membership ON membership.id = cycle."membershipId"
        WHERE membership."qrToken" = $1
          AND cycle."completedAt" IS NULL
          AND NOT EXISTS (
            SELECT 1 FROM "StampEvent" event WHERE event."cycleId" = cycle.id
          )
      `, ["membership-e2e-token"]);
      return result.rows[0].count;
    }).toBe(1);
  } finally {
    await pool.end();
  }

  await page.goto("/panel");
  await expect(page.getByText("Premios entregados")).toBeVisible();
});
