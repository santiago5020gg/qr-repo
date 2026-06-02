import type { PrismaClient } from "@/generated/prisma/client";

export type DashboardMetrics = {
  deliveredRewards: number;
  totalCustomers: number;
  totalStamps: number;
  visitsThisWeek: number;
  visitsToday: number;
};

function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  ));
}

function startOfUtcWeek(date: Date) {
  const start = startOfUtcDay(date);
  const day = start.getUTCDay();
  start.setUTCDate(start.getUTCDate() - (day === 0 ? 6 : day - 1));
  return start;
}

export async function getDashboardMetrics(
  prisma: PrismaClient,
  businessId: string,
  now = new Date(),
): Promise<DashboardMetrics> {
  const eventScope = {
    cycle: { membership: { businessId } },
    type: "ADD" as const,
  };

  const [
    totalCustomers,
    visitsToday,
    visitsThisWeek,
    totalStamps,
    deliveredRewards,
  ] = await Promise.all([
    prisma.membership.count({ where: { businessId } }),
    prisma.stampEvent.count({
      where: {
        ...eventScope,
        createdAt: { gte: startOfUtcDay(now), lte: now },
      },
    }),
    prisma.stampEvent.count({
      where: {
        ...eventScope,
        createdAt: { gte: startOfUtcWeek(now), lte: now },
      },
    }),
    prisma.stampEvent.count({ where: eventScope }),
    prisma.rewardEvent.count({
      where: { cycle: { membership: { businessId } } },
    }),
  ]);

  return {
    deliveredRewards,
    totalCustomers,
    totalStamps,
    visitsThisWeek,
    visitsToday,
  };
}
