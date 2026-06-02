import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: {
    business: { findUnique: vi.fn() },
    customer: { upsert: vi.fn() },
    membership: { upsert: vi.fn() },
  },
}));

import { registerCustomer } from "@/server/customer/customerService";

beforeEach(() => {
  prisma.business.findUnique.mockReset();
  prisma.customer.upsert.mockReset();
  prisma.membership.upsert.mockReset();
});

describe("customer service", () => {
  it("normalizes customer email and creates a unique business membership", async () => {
    prisma.business.findUnique.mockResolvedValue({ id: "business_1" });
    prisma.customer.upsert.mockResolvedValue({
      email: "client@example.com",
      id: "customer_1",
    });
    prisma.membership.upsert.mockResolvedValue({
      id: "membership_1",
      qrToken: "membership-token",
    });

    await registerCustomer(prisma as never, "business-token", {
      birthDate: new Date("1990-05-20T00:00:00.000Z"),
      consentedAt: new Date("2026-06-02T12:00:00.000Z"),
      email: " CLIENT@Example.com ",
      fullName: "Ana Clienta",
      locale: "es",
      phoneCountryCode: "+507",
      phoneNumber: "60000000",
    });

    expect(prisma.customer.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: "client@example.com" },
      }),
    );
    expect(prisma.membership.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          customerId_businessId: {
            businessId: "business_1",
            customerId: "customer_1",
          },
        },
      }),
    );
    expect(
      prisma.membership.upsert.mock.calls[0][0].create.qrToken,
    ).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });
});
