import { beforeEach, describe, expect, it, vi } from "vitest";

import { addStamp, removeStamp } from "@/server/stamps/stampService";

type Cycle = {
  completedAt: Date | null;
  events: Array<{ type: "ADD" | "REMOVE" }>;
  id: string;
  membershipId: string;
  reward?: { id: string; rewardText: string } | null;
  sequence: number;
};

function createFixture() {
  const cycles: Cycle[] = [];
  const rewards: Array<{ cycleId: string; id: string; rewardText: string }> = [];
  let cycleIndex = 0;
  let rewardIndex = 0;

  const tx = {
    membership: {
      findFirst: vi.fn().mockResolvedValue({
        business: {
          loyaltyProgram: {
            requiredStamps: 3,
            rewardText: "Café gratis",
          },
        },
        id: "membership_1",
      }),
    },
    rewardEvent: {
      create: vi.fn(({ data }) => {
        const reward = {
          cycleId: data.cycleId,
          id: `reward_${++rewardIndex}`,
          rewardText: data.rewardText,
        };
        rewards.push(reward);
        const cycle = cycles.find((item) => item.id === data.cycleId);
        if (cycle) cycle.reward = reward;
        return reward;
      }),
    },
    stampCycle: {
      create: vi.fn(({ data }) => {
        const cycle = {
          completedAt: null,
          events: [],
          id: `cycle_${++cycleIndex}`,
          membershipId: data.membershipId,
          reward: null,
          sequence: data.sequence,
        };
        cycles.push(cycle);
        return cycle;
      }),
      findFirst: vi.fn(() => {
        return [...cycles].sort((a, b) => b.sequence - a.sequence)[0] ?? null;
      }),
      update: vi.fn(({ data, where }) => {
        const cycle = cycles.find((item) => item.id === where.id);
        if (!cycle) throw new Error("cycle missing");
        cycle.completedAt = data.completedAt;
        return cycle;
      }),
    },
    stampEvent: {
      create: vi.fn(({ data }) => {
        const cycle = cycles.find((item) => item.id === data.cycleId);
        if (!cycle) throw new Error("cycle missing");
        cycle.events.push({ type: data.type });
        return { id: `event_${cycle.events.length}`, ...data };
      }),
    },
  };
  const prisma = {
    $transaction: vi.fn((callback) => callback(tx)),
  };

  return { cycles, prisma, rewards };
}

describe("stamp service", () => {
  let fixture: ReturnType<typeof createFixture>;

  beforeEach(() => {
    fixture = createFixture();
  });

  it("delivers a reward and creates a fresh cycle on the final stamp", async () => {
    await addStamp(fixture.prisma as never, {
      membershipId: "membership_1",
      ownerId: "owner_1",
    });
    await addStamp(fixture.prisma as never, {
      membershipId: "membership_1",
      ownerId: "owner_1",
    });
    const result = await addStamp(fixture.prisma as never, {
      membershipId: "membership_1",
      ownerId: "owner_1",
    });

    expect(result.completedReward?.rewardText).toBe("Café gratis");
    expect(result.activeCycle.currentStamps).toBe(0);
    expect(fixture.rewards).toHaveLength(1);
    expect(fixture.cycles).toHaveLength(2);
  });

  it("removes only from the active cycle and never reverses a delivered reward", async () => {
    for (let count = 0; count < 4; count += 1) {
      await addStamp(fixture.prisma as never, {
        membershipId: "membership_1",
        ownerId: "owner_1",
      });
    }

    const result = await removeStamp(fixture.prisma as never, {
      membershipId: "membership_1",
      ownerId: "owner_1",
    });

    expect(result.activeCycle.currentStamps).toBe(0);
    expect(fixture.rewards).toHaveLength(1);
    expect(fixture.cycles[0].events).toHaveLength(3);
  });
});
