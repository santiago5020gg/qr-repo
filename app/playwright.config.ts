import "dotenv/config";
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  globalSetup: "./tests/e2e/globalSetup.ts",
  use: {
    baseURL: "http://127.0.0.1:3000",
    locale: "es-PA",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev",
    env: {
      E2E_MAILBOX_ENABLED: "true",
    },
    reuseExistingServer: !process.env.CI,
    url: "http://127.0.0.1:3000",
  },
});
