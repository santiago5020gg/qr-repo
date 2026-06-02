import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: {
    customerSession: {
      create: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}));

import {
  createCustomerSession,
  readCustomerSessionToken,
  requireCustomerSession,
  serializeCustomerSessionCookie,
} from "@/server/customer/customerSession";

beforeEach(() => {
  prisma.customerSession.create.mockReset();
  prisma.customerSession.findFirst.mockReset();
});

describe("customer session", () => {
  it("stores an opaque token hash and serializes a separate customer cookie", async () => {
    await createCustomerSession(prisma as never, "customer_1");
    const data = prisma.customerSession.create.mock.calls[0][0].data;

    expect(data.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(serializeCustomerSessionCookie("opaque-token")).toContain(
      "customer_session=opaque-token",
    );
    expect(
      readCustomerSessionToken({
        headers: { cookie: "customer_session=opaque-token" },
      }),
    ).toBe("opaque-token");
  });

  it("requires an unexpired customer session", async () => {
    prisma.customerSession.findFirst.mockResolvedValue({ customer: { id: "customer_1" } });

    await requireCustomerSession(prisma as never, "opaque-token");

    expect(prisma.customerSession.findFirst).toHaveBeenCalledWith({
      where: {
        expiresAt: { gt: expect.any(Date) },
        tokenHash: expect.stringMatching(/^[a-f0-9]{64}$/),
      },
      select: {
        customer: {
          select: { id: true },
        },
      },
    });
  });
});
