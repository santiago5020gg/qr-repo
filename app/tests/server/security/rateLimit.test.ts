import { describe, expect, it } from "vitest";

import { consumeRateLimit } from "@/server/security/rateLimit";

function createPrisma() {
  const buckets = new Map<string, {
    count: number;
    key: string;
    windowEndsAt: Date;
  }>();
  const rateLimitBucket = {
    create: async ({ data }: { data: { count: number; key: string; windowEndsAt: Date } }) => {
      buckets.set(data.key, data);
      return data;
    },
    findUnique: async ({ where }: { where: { key: string } }) => buckets.get(where.key) ?? null,
    update: async ({
      data,
      where,
    }: {
      data: { count: number; windowEndsAt?: Date };
      where: { key: string };
    }) => {
      const current = buckets.get(where.key);
      if (!current) {
        throw new Error("Bucket not found");
      }
      const updated = { ...current, ...data };
      buckets.set(where.key, updated);
      return updated;
    },
  };
  return {
    $transaction: async (callback: (transaction: { rateLimitBucket: typeof rateLimitBucket }) => unknown) => (
      callback({ rateLimitBucket })
    ),
  };
}

describe("consumeRateLimit", () => {
  it("blocks the sixth OTP request within ten minutes", async () => {
    const prisma = createPrisma();
    const now = new Date("2026-06-02T12:00:00.000Z");

    for (let count = 0; count < 5; count += 1) {
      await expect(consumeRateLimit(prisma as never, {
        action: "otp",
        identity: "client@example.com|127.0.0.1",
        limit: 5,
        now,
        windowMs: 10 * 60 * 1000,
      })).resolves.toBe(true);
    }
    await expect(consumeRateLimit(prisma as never, {
      action: "otp",
      identity: "client@example.com|127.0.0.1",
      limit: 5,
      now,
      windowMs: 10 * 60 * 1000,
    })).resolves.toBe(false);
  });

  it("starts a fresh bucket after the window expires", async () => {
    const prisma = createPrisma();
    const start = new Date("2026-06-02T12:00:00.000Z");

    await consumeRateLimit(prisma as never, {
      action: "login",
      identity: "owner@example.com|127.0.0.1",
      limit: 1,
      now: start,
      windowMs: 15 * 60 * 1000,
    });

    await expect(consumeRateLimit(prisma as never, {
      action: "login",
      identity: "owner@example.com|127.0.0.1",
      limit: 1,
      now: new Date("2026-06-02T12:16:00.000Z"),
      windowMs: 15 * 60 * 1000,
    })).resolves.toBe(true);
  });
});
