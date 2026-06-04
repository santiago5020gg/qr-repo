import type { NextApiRequest, NextApiResponse } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getPrisma, session, stamps } = vi.hoisted(() => ({
  getPrisma: vi.fn(),
  session: {
    readCustomerSessionToken: vi.fn(),
    requireCustomerSession: vi.fn(),
  },
  stamps: {
    getMembershipProgress: vi.fn(),
  },
}));

vi.mock("@/server/db", () => ({ getPrisma }));
vi.mock("@/server/customer/customerSession", () => session);
vi.mock("@/server/stamps/stampService", () => stamps);

import membershipHandler from "@/pages/api/customer/membership/[token]";

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn(), setHeader: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response as unknown as NextApiResponse;
}

beforeEach(() => {
  getPrisma.mockReset();
  session.readCustomerSessionToken.mockReset();
  session.requireCustomerSession.mockReset();
  stamps.getMembershipProgress.mockReset();
});

describe("customer membership api", () => {
  it("rejects a card request without a customer session", async () => {
    getPrisma.mockReturnValue({});
    session.requireCustomerSession.mockResolvedValue(null);
    const response = createResponse();

    await membershipHandler(
      { headers: {}, method: "GET", query: { token: "card-token" } } as unknown as NextApiRequest,
      response,
    );

    expect(response.status).toHaveBeenCalledWith(401);
  });

  it("loads only the membership belonging to the authenticated customer", async () => {
    const prisma = { membership: { findFirst: vi.fn().mockResolvedValue(null) } };
    getPrisma.mockReturnValue(prisma);
    session.requireCustomerSession.mockResolvedValue({ customer: { id: "customer_1" } });
    const response = createResponse();

    await membershipHandler(
      { headers: {}, method: "GET", query: { token: "card-token" } } as unknown as NextApiRequest,
      response,
    );

    expect(prisma.membership.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { customerId: "customer_1", qrToken: "card-token" },
      }),
    );
    expect(response.status).toHaveBeenCalledWith(404);
  });

  it("uses the requested activity page and returns activity pagination", async () => {
    const prisma = {
      membership: {
        findFirst: vi.fn().mockResolvedValue({
          business: {
            logoUrl: null,
            loyaltyProgram: {
              requiredStamps: 8,
              rewardText: "Cafe gratis",
            },
            name: "Cafe",
            primaryColor: "#123456",
          },
          id: "membership_1",
          qrToken: "card-token",
        }),
      },
    };
    getPrisma.mockReturnValue(prisma);
    session.requireCustomerSession.mockResolvedValue({ customer: { id: "customer_1" } });
    stamps.getMembershipProgress.mockResolvedValue({
      activity: [{ id: "event_1", occurredAt: "2026-06-04T14:52:00.000Z", type: "STAMP_ADDED" }],
      activityPagination: { page: 2, pageSize: 30, total: 31, totalPages: 2 },
      currentStamps: 1,
    });
    const response = createResponse();

    await membershipHandler(
      { headers: {}, method: "GET", query: { activityPage: "2", token: "card-token" } } as unknown as NextApiRequest,
      response,
    );

    expect(stamps.getMembershipProgress).toHaveBeenCalledWith(prisma, "membership_1", 2);
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({
      activityPagination: { page: 2, pageSize: 30, total: 31, totalPages: 2 },
    }));
  });
});
