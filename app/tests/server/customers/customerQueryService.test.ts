import { describe, expect, it, vi } from "vitest";

import {
  getCustomerDetail,
  listCustomers,
} from "@/server/customers/customerQueryService";

function createCustomer() {
  return {
    birthDate: new Date("1990-04-12T00:00:00.000Z"),
    email: "santiago@example.com",
    fullName: "Santiago Restrepo Burgos",
    phoneCountryCode: "+507",
    phoneNumber: "60001234",
  };
}

function createListPrisma(cycles: Array<{
  completedAt: Date | null;
  events: Array<{
    createdAt: Date;
    id?: string;
    type: "ADD" | "REMOVE";
  }>;
}>) {
  return {
    membership: {
      count: vi.fn().mockResolvedValue(1),
      findMany: vi.fn().mockResolvedValue([{
        customer: createCustomer(),
        cycles,
        id: "membership_1",
      }]),
    },
    loyaltyProgram: {
      findUnique: vi.fn().mockResolvedValue({ requiredStamps: 8 }),
    },
  };
}

function createListPrismaWithMemberships(memberships: Array<{
  customer: ReturnType<typeof createCustomer>;
  cycles: Array<{
    completedAt: Date | null;
    events: Array<{
      createdAt: Date;
      id?: string;
      type: "ADD" | "REMOVE";
    }>;
  }>;
  id: string;
}>) {
  return {
    membership: {
      count: vi.fn().mockResolvedValue(memberships.length),
      findMany: vi.fn().mockResolvedValue(memberships),
    },
    loyaltyProgram: {
      findUnique: vi.fn().mockResolvedValue({ requiredStamps: 8 }),
    },
  };
}

function createDetailPrisma(cycles: Array<{
  completedAt: Date | null;
  events: Array<{
    createdAt: Date;
    id: string;
    type: "ADD" | "REMOVE";
  }>;
  reward?: {
    deliveredAt: Date;
    id: string;
  } | null;
}>) {
  return {
    membership: {
      findFirst: vi.fn().mockResolvedValue({
        customer: createCustomer(),
        cycles,
        id: "membership_1",
      }),
    },
    loyaltyProgram: {
      findUnique: vi.fn().mockResolvedValue({ requiredStamps: 8 }),
    },
  };
}

describe("customer query service", () => {
  it("filters customers by normalized phone, email or name", async () => {
    const prisma = createListPrisma([{
      completedAt: null,
      events: [{
        createdAt: new Date("2026-06-01T10:00:00.000Z"),
        type: "ADD",
      }],
    }]);

    const result = await listCustomers(prisma as never, {
      businessId: "business_1",
      month: "all",
      page: 1,
      query: "santiago",
    });

    expect(result.items.map((item) => item.fullName)).toEqual([
      "Santiago Restrepo Burgos",
    ]);
    expect(result.items[0]).toMatchObject({
      currentStamps: 1,
      totalVisits: 1,
    });
    expect(prisma.membership.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        businessId: "business_1",
        customer: {
          OR: [
            { fullName: { contains: "santiago", mode: "insensitive" } },
            { email: { contains: "santiago", mode: "insensitive" } },
          ],
        },
      },
    }));
  });

  it("filters customers by birthday month and day", async () => {
    const cycles = [{
      completedAt: null,
      events: [{
        createdAt: new Date("2026-06-01T10:00:00.000Z"),
        type: "ADD" as const,
      }],
    }];
    const prisma = createListPrismaWithMemberships([
      {
        customer: createCustomer(),
        cycles,
        id: "membership_1",
      },
      {
        customer: {
          ...createCustomer(),
          birthDate: new Date("1991-04-13T00:00:00.000Z"),
          fullName: "Laura Perez",
        },
        cycles,
        id: "membership_2",
      },
      {
        customer: {
          ...createCustomer(),
          birthDate: new Date("1992-05-12T00:00:00.000Z"),
          fullName: "Camilo Vargas",
        },
        cycles,
        id: "membership_3",
      },
    ]);

    const result = await listCustomers(prisma as never, {
      birthDay: "12",
      birthMonth: "4",
      businessId: "business_1",
      month: "all",
      page: 1,
      query: "",
    });

    expect(result.items.map((item) => item.fullName)).toEqual([
      "Santiago Restrepo Burgos",
    ]);
    expect(result.total).toBe(1);
  });

  it("counts an added stamp as one visit", async () => {
    const prisma = createListPrisma([{
      completedAt: null,
      events: [{
        createdAt: new Date("2026-06-01T10:00:00.000Z"),
        type: "ADD",
      }],
    }]);

    const result = await listCustomers(prisma as never, {
      businessId: "business_1",
      month: "all",
      page: 1,
      query: "",
    });

    expect(result.items[0].totalVisits).toBe(1);
  });

  it("subtracts a removed stamp from visits", async () => {
    const prisma = createListPrisma([{
      completedAt: null,
      events: [
        {
          createdAt: new Date("2026-06-01T10:00:00.000Z"),
          type: "ADD",
        },
        {
          createdAt: new Date("2026-06-01T11:00:00.000Z"),
          type: "REMOVE",
        },
      ],
    }]);

    const result = await listCustomers(prisma as never, {
      businessId: "business_1",
      month: "all",
      page: 1,
      query: "",
    });

    expect(result.items[0]).toMatchObject({
      currentStamps: 0,
      totalVisits: 0,
    });
  });

  it("preserves visits from a completed stamp cycle", async () => {
    const prisma = createListPrisma([
      {
        completedAt: new Date("2026-06-01T18:00:00.000Z"),
        events: Array.from({ length: 8 }, (_, index) => ({
          createdAt: new Date(`2026-06-01T${String(index + 10).padStart(2, "0")}:00:00.000Z`),
          type: "ADD" as const,
        })),
      },
      {
        completedAt: null,
        events: [],
      },
    ]);

    const result = await listCustomers(prisma as never, {
      businessId: "business_1",
      month: "all",
      page: 1,
      query: "",
    });

    expect(result.items[0]).toMatchObject({
      currentStamps: 0,
      totalVisits: 8,
    });
  });

  it("ignores the latest added stamp for last visit when it was reverted", async () => {
    const prisma = createListPrisma([{
      completedAt: null,
      events: [
        {
          createdAt: new Date("2026-06-01T10:00:00.000Z"),
          type: "ADD",
        },
        {
          createdAt: new Date("2026-06-01T11:00:00.000Z"),
          type: "ADD",
        },
        {
          createdAt: new Date("2026-06-01T12:00:00.000Z"),
          type: "REMOVE",
        },
      ],
    }]);

    const result = await listCustomers(prisma as never, {
      businessId: "business_1",
      month: "all",
      page: 1,
      query: "",
    });

    expect(result.items[0].lastVisitAt).toBe("2026-06-01T10:00:00.000Z");
  });

  it("orders detail activity descending with id as a stable tiebreaker", async () => {
    const prisma = createDetailPrisma([{
      completedAt: null,
      events: [
        {
          createdAt: new Date("2026-06-01T10:00:00.000Z"),
          id: "stamp_a",
          type: "ADD",
        },
        {
          createdAt: new Date("2026-06-01T10:00:00.000Z"),
          id: "stamp_z",
          type: "REMOVE",
        },
        {
          createdAt: new Date("2026-06-01T11:00:00.000Z"),
          id: "stamp_latest",
          type: "ADD",
        },
      ],
    }]);

    const result = await getCustomerDetail(
      prisma as never,
      "business_1",
      "membership_1",
      1,
    );

    expect(result?.activity.map((event) => event.id)).toEqual([
      "stamp_latest",
      "stamp_z",
      "stamp_a",
    ]);
  });

  it("returns activity in pages of 30 records", async () => {
    const prisma = createDetailPrisma([{
      completedAt: null,
      events: Array.from({ length: 31 }, (_, index) => ({
        createdAt: new Date(`2026-06-01T10:${String(index).padStart(2, "0")}:00.000Z`),
        id: `stamp_${String(index).padStart(2, "0")}`,
        type: "ADD" as const,
      })),
    }]);

    const firstPage = await getCustomerDetail(
      prisma as never,
      "business_1",
      "membership_1",
      1,
    );
    const secondPage = await getCustomerDetail(
      prisma as never,
      "business_1",
      "membership_1",
      2,
    );

    expect(firstPage?.activity).toHaveLength(30);
    expect(firstPage?.activityPagination).toEqual({
      page: 1,
      pageSize: 30,
      total: 31,
      totalPages: 2,
    });
    expect(secondPage?.activity.map((event) => event.id)).toEqual(["stamp_00"]);
    expect(secondPage?.activityPagination).toEqual({
      page: 2,
      pageSize: 30,
      total: 31,
      totalPages: 2,
    });
  });
});
