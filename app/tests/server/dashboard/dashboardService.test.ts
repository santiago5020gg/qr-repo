import { describe, expect, it, vi } from "vitest";

import { getDashboardMetrics } from "@/server/dashboard/dashboardService";

describe("dashboard service", () => {
  it("counts customers, today visits, weekly visits, stamps and rewards", async () => {
    const prisma = {
      membership: {
        count: vi.fn().mockResolvedValue(2),
      },
      rewardEvent: {
        count: vi.fn().mockResolvedValue(1),
      },
      stampEvent: {
        count: vi.fn()
          .mockResolvedValueOnce(3)
          .mockResolvedValueOnce(5)
          .mockResolvedValueOnce(8),
      },
    };

    const metrics = await getDashboardMetrics(
      prisma as never,
      "business_1",
      new Date("2026-06-03T12:00:00.000Z"),
    );

    expect(metrics).toEqual({
      totalCustomers: 2,
      visitsToday: 3,
      visitsThisWeek: 5,
      totalStamps: 8,
      deliveredRewards: 1,
    });
    expect(prisma.membership.count).toHaveBeenCalledWith({
      where: { businessId: "business_1" },
    });
    expect(prisma.stampEvent.count).toHaveBeenCalledWith({
      where: {
        createdAt: {
          gte: new Date("2026-06-01T00:00:00.000Z"),
          lte: new Date("2026-06-03T12:00:00.000Z"),
        },
        cycle: { membership: { businessId: "business_1" } },
        type: "ADD",
      },
    });
  });
});
