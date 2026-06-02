import type { NextApiRequest, NextApiResponse } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { emailService, getPrisma, ownerSession, stampService } = vi.hoisted(() => ({
  emailService: {
    createEmailClient: vi.fn(() => ({})),
    sendRewardCompletedEmail: vi.fn(),
    sendStampAddedEmail: vi.fn(),
  },
  getPrisma: vi.fn(),
  ownerSession: {
    readOwnerSessionToken: vi.fn(() => "opaque-token"),
    requireOwnerSession: vi.fn(),
  },
  stampService: {
    addStamp: vi.fn(),
    removeStamp: vi.fn(),
  },
}));

vi.mock("@/server/db", () => ({ getPrisma }));
vi.mock("@/server/auth/ownerSession", () => ownerSession);
vi.mock("@/server/email/emailService", () => emailService);
vi.mock("@/server/stamps/stampService", () => stampService);

import handler from "@/pages/api/owner/memberships/[id]/stamps";

function createResponse() {
  const response = { json: vi.fn(), setHeader: vi.fn(), status: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response as unknown as NextApiResponse;
}

function createRequest(body: unknown) {
  return {
    body,
    headers: {},
    method: "POST",
    query: { id: "membership_1" },
  } as unknown as NextApiRequest;
}

beforeEach(() => {
  emailService.sendRewardCompletedEmail.mockReset();
  emailService.sendStampAddedEmail.mockReset();
  getPrisma.mockReset();
  ownerSession.requireOwnerSession.mockReset();
  stampService.addStamp.mockReset();
  stampService.removeStamp.mockReset();
});

describe("owner membership stamp api", () => {
  it("rejects adding a stamp to another owner's membership", async () => {
    getPrisma.mockReturnValue({});
    ownerSession.requireOwnerSession.mockResolvedValue({ owner: { id: "owner_2" } });
    stampService.addStamp.mockRejectedValue(new Error("Membresía no encontrada"));
    const response = createResponse();

    await handler(createRequest({ action: "ADD" }), response);

    expect(response.status).toHaveBeenCalledWith(404);
  });

  it("returns the committed stamp result when the notification provider fails", async () => {
    const result = {
      activeCycle: { currentStamps: 1, id: "cycle_1", sequence: 1 },
    };
    getPrisma.mockReturnValue({
      membership: {
        findUnique: vi.fn().mockResolvedValue({
          customer: {
            email: "client@example.com",
            fullName: "Ana Clienta",
            id: "customer_1",
            locale: "es",
          },
        }),
      },
    });
    ownerSession.requireOwnerSession.mockResolvedValue({ owner: { id: "owner_1" } });
    stampService.addStamp.mockResolvedValue(result);
    emailService.sendStampAddedEmail.mockRejectedValue(new Error("provider unavailable"));
    const response = createResponse();

    await handler(createRequest({ action: "ADD" }), response);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith(result);
  });
});
