import { afterEach, expect, it, vi } from "vitest";

const originalDatabaseUrl = process.env.DATABASE_URL;

afterEach(() => {
  vi.resetModules();

  if (originalDatabaseUrl === undefined) {
    delete process.env.DATABASE_URL;
  } else {
    process.env.DATABASE_URL = originalDatabaseUrl;
  }
});

it(
  "defers missing DATABASE_URL validation until getPrisma is called",
  async () => {
    delete process.env.DATABASE_URL;
    vi.resetModules();

    const { getPrisma } = await import("@/server/db");

    expect(() => getPrisma()).toThrow("DATABASE_URL is not configured");
  },
  15_000,
);
