import type { NextApiRequest, NextApiResponse } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getPrisma, session } = vi.hoisted(() => ({
  getPrisma: vi.fn(),
  session: {
    readCustomerSessionToken: vi.fn(),
    requireCustomerSession: vi.fn(),
  },
}));

vi.mock("@/server/db", () => ({ getPrisma }));
vi.mock("@/server/customer/customerSession", () => session);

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
});
