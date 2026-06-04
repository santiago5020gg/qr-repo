import type { Prisma, PrismaClient } from "@/generated/prisma/client";

export type StampActivity = {
  id: string;
  occurredAt: string;
  type: "STAMP_ADDED" | "STAMP_REMOVED" | "REWARD_DELIVERED";
};

const ACTIVITY_PAGE_SIZE = 30;

export type StampMutationResult = {
  activeCycle: {
    currentStamps: number;
    id: string;
    sequence: number;
  };
  completedReward?: {
    id: string;
    rewardText: string;
  };
};

export type MembershipProgress = {
  activity: StampActivity[];
  activityPagination: {
    page: number;
    pageSize: typeof ACTIVITY_PAGE_SIZE;
    total: number;
    totalPages: number;
  };
  currentStamps: number;
};

type StampMutationInput = {
  membershipId: string;
  ownerId: string;
};

type StampDbClient = PrismaClient | Prisma.TransactionClient;

type StampEvent = {
  type: "ADD" | "REMOVE";
};

type StampCycle = {
  completedAt: Date | null;
  events: StampEvent[];
  id: string;
  sequence: number;
};

function countStamps(events: StampEvent[]) {
  return events.reduce(
    (total, event) => total + (event.type === "ADD" ? 1 : -1),
    0,
  );
}

async function getMembershipForOwner(
  prisma: StampDbClient,
  { membershipId, ownerId }: StampMutationInput,
) {
  const membership = await prisma.membership.findFirst({
    where: {
      id: membershipId,
      business: {
        ownerId,
      },
    },
    select: {
      id: true,
      business: {
        select: {
          loyaltyProgram: {
            select: {
              requiredStamps: true,
              rewardText: true,
            },
          },
        },
      },
    },
  });

  if (!membership?.business.loyaltyProgram) {
    throw new Error("Membresía no encontrada");
  }

  return membership;
}

async function getOrCreateActiveCycle(
  prisma: StampDbClient,
  membershipId: string,
) {
  const latestCycle = await prisma.stampCycle.findFirst({
    where: { membershipId },
    include: { events: true },
    orderBy: { sequence: "desc" },
  }) as StampCycle | null;

  if (latestCycle && !latestCycle.completedAt) {
    return latestCycle;
  }

  return prisma.stampCycle.create({
    data: {
      membershipId,
      sequence: latestCycle ? latestCycle.sequence + 1 : 1,
    },
    include: { events: true },
  }) as Promise<StampCycle>;
}

export async function addStamp(
  prisma: PrismaClient,
  input: StampMutationInput,
): Promise<StampMutationResult> {
  return prisma.$transaction(async (transaction) => {
    const membership = await getMembershipForOwner(transaction, input);
    const cycle = await getOrCreateActiveCycle(transaction, input.membershipId);
    const currentStamps = countStamps(cycle.events);
    const program = membership.business.loyaltyProgram;
    if (!program) {
      throw new Error("Programa de lealtad no encontrado");
    }

    await transaction.stampEvent.create({
      data: {
        cycleId: cycle.id,
        ownerId: input.ownerId,
        type: "ADD",
      },
    });

    if (currentStamps + 1 < program.requiredStamps) {
      return {
        activeCycle: {
          currentStamps: currentStamps + 1,
          id: cycle.id,
          sequence: cycle.sequence,
        },
      };
    }

    const reward = await transaction.rewardEvent.create({
      data: {
        cycleId: cycle.id,
        rewardText: program.rewardText,
      },
    });
    await transaction.stampCycle.update({
      where: { id: cycle.id },
      data: { completedAt: new Date() },
    });
    const nextCycle = await transaction.stampCycle.create({
      data: {
        membershipId: input.membershipId,
        sequence: cycle.sequence + 1,
      },
      include: { events: true },
    });

    return {
      activeCycle: {
        currentStamps: 0,
        id: nextCycle.id,
        sequence: nextCycle.sequence,
      },
      completedReward: {
        id: reward.id,
        rewardText: reward.rewardText,
      },
    };
  }, { isolationLevel: "Serializable" });
}

export async function removeStamp(
  prisma: PrismaClient,
  input: StampMutationInput,
): Promise<StampMutationResult> {
  return prisma.$transaction(async (transaction) => {
    await getMembershipForOwner(transaction, input);
    const cycle = await getOrCreateActiveCycle(transaction, input.membershipId);
    const currentStamps = countStamps(cycle.events);

    if (currentStamps <= 0) {
      throw new Error("No hay sellos activos para retirar");
    }

    await transaction.stampEvent.create({
      data: {
        cycleId: cycle.id,
        ownerId: input.ownerId,
        type: "REMOVE",
      },
    });

    return {
      activeCycle: {
        currentStamps: currentStamps - 1,
        id: cycle.id,
        sequence: cycle.sequence,
      },
    };
  }, { isolationLevel: "Serializable" });
}

export async function getMembershipProgress(
  prisma: PrismaClient,
  membershipId: string,
  activityPage = 1,
): Promise<MembershipProgress> {
  const membership = await prisma.membership.findUnique({
    where: { id: membershipId },
    select: {
      cycles: {
        orderBy: { sequence: "desc" },
        select: {
          completedAt: true,
          events: {
            orderBy: { createdAt: "desc" },
            select: {
              createdAt: true,
              id: true,
              type: true,
            },
          },
          reward: {
            select: {
              deliveredAt: true,
              id: true,
            },
          },
        },
      },
    },
  });

  const cycles = membership?.cycles ?? [];
  const activeCycle = cycles.find((cycle) => !cycle.completedAt);
  const allActivity = cycles.flatMap((cycle) => [
    ...cycle.events.map((event) => ({
      id: event.id,
      occurredAt: event.createdAt.toISOString(),
      type: event.type === "ADD" ? "STAMP_ADDED" as const : "STAMP_REMOVED" as const,
    })),
    ...(cycle.reward
      ? [{
          id: cycle.reward.id,
          occurredAt: cycle.reward.deliveredAt.toISOString(),
          type: "REWARD_DELIVERED" as const,
        }]
      : []),
  ]).sort((left, right) => (
    right.occurredAt.localeCompare(left.occurredAt)
    || right.id.localeCompare(left.id)
  ));
  const total = allActivity.length;
  const activity = allActivity.slice(
    (activityPage - 1) * ACTIVITY_PAGE_SIZE,
    activityPage * ACTIVITY_PAGE_SIZE,
  );

  return {
    activity,
    activityPagination: {
      page: activityPage,
      pageSize: ACTIVITY_PAGE_SIZE,
      total,
      totalPages: Math.ceil(total / ACTIVITY_PAGE_SIZE),
    },
    currentStamps: activeCycle ? countStamps(activeCycle.events) : 0,
  };
}
