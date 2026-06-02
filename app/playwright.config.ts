import "dotenv/config";
import { defineConfig } from "@playwright/test";

const port = process.env.E2E_PORT ?? "3000";
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  globalSetup: "./tests/e2e/globalSetup.ts",
  use: {
    baseURL,
    locale: "es-PA",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm run dev -- --port ${port}`,
    env: {
      E2E_MAILBOX_ENABLED: "true",
    },
    reuseExistingServer: !process.env.CI,
    url: baseURL,
  },
});
