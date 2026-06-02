import { expect, test } from "@playwright/test";

import {
  expectNoHorizontalOverflow,
  loginOwner,
  registerCustomer,
} from "./helpers";

const viewports = {
  mobile: { height: 844, width: 390 },
  tablet: { height: 1024, width: 768 },
  desktop: { height: 1000, width: 1440 },
};

test("keeps public and owner screens usable at representative widths", async ({ page }) => {
  await loginOwner(page);
  const cardUrl = await registerCustomer(page, `responsive.${Date.now()}.e2e@example.com`);

  for (const viewport of Object.values(viewports)) {
    await page.setViewportSize(viewport);
    for (const [url, primaryAction] of [
      ["/", /Registrarse/],
      ["/configurar-negocio", /Siguiente/],
      ["/panel", /Escanear QR de cliente/],
      ["/panel/mi-qr", /Descargar/],
      ["/panel/escanear?token=membership-e2e-token", /Cliente E2E/],
      ["/panel/clientes", /Buscar por nombre/],
      ["/panel/ajustes", /Guardar cambios/],
      ["/unirme/business-e2e-token", /Registrarme y obtener mi tarjeta/],
      [cardUrl, /Tu QR personal/],
    ] as const) {
      await page.goto(url);
      await expectNoHorizontalOverflow(page);
      await expect(page.getByText(primaryAction).first()).toBeVisible();
    }
  }
});
