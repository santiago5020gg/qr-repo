import { expect, test, type Locator } from "@playwright/test";
import { Pool } from "pg";

import { loginOwner } from "./helpers";

async function addOlderActivity(pool: Pool) {
  const membership = await pool.query<{ membershipId: string; ownerId: string }>(`
    SELECT membership.id AS "membershipId", business."ownerId"
    FROM "Membership" membership
    JOIN "Business" business ON business.id = membership."businessId"
    WHERE membership."qrToken" = $1
  `, ["membership-e2e-token"]);
  const { membershipId, ownerId } = membership.rows[0];

  for (let sequence = -10; sequence < 0; sequence += 1) {
    const cycleId = `pagination-cycle-${sequence}`;
    await pool.query(`
      INSERT INTO "StampCycle" (id, "membershipId", sequence, "completedAt")
      VALUES ($1, $2, $3, $4)
    `, [cycleId, membershipId, sequence, new Date("2026-05-01T12:00:00.000Z")]);
    for (let stamp = 1; stamp <= 3; stamp += 1) {
      await pool.query(`
        INSERT INTO "StampEvent" (id, "cycleId", type, "ownerId", "createdAt")
        VALUES ($1, $2, 'ADD', $3, $4)
      `, [
        `pagination-event-${sequence}-${stamp}`,
        cycleId,
        ownerId,
        new Date(`2026-05-${String(sequence + 11).padStart(2, "0")}T12:0${stamp}:00.000Z`),
      ]);
    }
  }
}

async function expectVisits(dialog: Locator, visits: number) {
  await expect(dialog.locator("p").filter({ hasText: "Visitas" }).getByText(String(visits), { exact: true })).toBeVisible();
}

test("shows net visits, reward activity and paginated history from the customer modal", async ({ page }) => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    await loginOwner(page);
    await page.goto("/panel/clientes");
    await page.getByRole("button", { name: "Cliente E2E", exact: true }).first().click();
    let dialog = page.getByRole("dialog", { name: "Detalle de Cliente E2E" });
    await expect(dialog).toBeVisible();
    await expectVisits(dialog, 0);

    await dialog.getByRole("button", { name: "Agregar sello 1" }).click();
    await expectVisits(dialog, 1);
    await dialog.getByRole("button", { name: "Quitar sello 1" }).click();
    await expect(page.getByRole("dialog", { name: "Confirmar eliminación" })).toBeVisible();
    await page.getByRole("button", { name: "Quitar sello", exact: true }).click();
    await expectVisits(dialog, 0);

    await dialog.getByRole("button", { name: "Agregar sello 1" }).click();
    await dialog.getByRole("button", { name: "Agregar sello 2" }).click();
    await dialog.getByRole("button", { name: "Agregar sello 3" }).click();
    await expect(dialog.getByText("0 de 3 sellos")).toBeVisible();
    await expectVisits(dialog, 3);
    await expect(dialog.getByText("Recompensa dada")).toBeVisible();
    await expect(dialog.getByText(/^\d{2}\/\d{2}\/\d{4}, \d{2}:\d{2} · Recompensa dada$/)).toBeVisible();

    const recentActivity = dialog.locator("section").filter({ hasText: "Actividad reciente" }).locator("li");
    const recentTimes = await recentActivity.evaluateAll((items) => items.map((item) => item.textContent?.slice(0, 17) ?? ""));
    expect(recentTimes).toEqual([...recentTimes].sort().reverse());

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

    await dialog.getByRole("button", { name: "Cerrar detalle" }).click();
    await addOlderActivity(pool);
    await page.reload();
    await page.getByRole("button", { name: "Cliente E2E", exact: true }).first().click();
    dialog = page.getByRole("dialog", { name: "Detalle de Cliente E2E" });
    const activity = dialog.locator("section").filter({ hasText: "Actividad reciente" }).locator("li");
    await expect(dialog.getByText("Página 1 de 2")).toBeVisible();
    await expect(activity).toHaveCount(30);
    await expect(activity.nth(6)).toHaveText(/^10\/05\/2026, \d{2}:03 · Sello agregado$/);
    await expect(activity.nth(29)).toHaveText(/^03\/05\/2026, \d{2}:01 · Sello agregado$/);
    await expect(dialog.getByRole("button", { name: "Anterior" })).toBeDisabled();
    await dialog.getByRole("button", { name: "Siguiente" }).click();
    await expect(dialog.getByText("Página 2 de 2")).toBeVisible();
    await expect(activity).toHaveCount(6);
    await expect(activity.first()).toHaveText(/^02\/05\/2026, \d{2}:03 · Sello agregado$/);
    await expect(activity.last()).toHaveText(/^01\/05\/2026, \d{2}:01 · Sello agregado$/);
    await expect(dialog.getByRole("button", { name: "Anterior" })).toBeEnabled();
    await expect(dialog.getByRole("button", { name: "Siguiente" })).toBeDisabled();
  } finally {
    await pool.end();
  }

  await page.goto("/panel");
  await expect(page.getByText("Premios entregados")).toBeVisible();
});
