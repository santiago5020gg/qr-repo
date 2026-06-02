import { describe, expect, it, vi } from "vitest";

import { listCustomers } from "@/server/customers/customerQueryService";

describe("customer query service", () => {
  it("filters customers by normalized phone, email or name", async () => {
    const prisma = {
      membership: {
        count: vi.fn().mockResolvedValue(1),
        findMany: vi.fn().mockResolvedValue([{
          customer: {
            birthDate: new Date("1990-04-12T00:00:00.000Z"),
            email: "santiago@example.com",
            fullName: "Santiago Restrepo Burgos",
            phoneCountryCode: "+507",
            phoneNumber: "60001234",
          },
          cycles: [{
            completedAt: null,
            events: [{
              createdAt: new Date("2026-06-01T10:00:00.000Z"),
              type: "ADD",
            }],
          }],
          id: "membership_1",
        }]),
      },
      loyaltyProgram: {
        findUnique: vi.fn().mockResolvedValue({ requiredStamps: 8 }),
      },
    };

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
});
