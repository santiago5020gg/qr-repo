import type { NextApiRequest, NextApiResponse } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getCustomerDetail, getPrisma, readOwnerSessionToken, requireOwnerSession } = vi.hoisted(() => ({
  getCustomerDetail: vi.fn(),
  getPrisma: vi.fn(() => ({
    business: {
      findUnique: vi.fn().mockResolvedValue({ id: "business_1" }),
    },
  })),
  readOwnerSessionToken: vi.fn(() => "opaque-token"),
  requireOwnerSession: vi.fn().mockResolvedValue({
    owner: { id: "owner_1" },
  }),
}));

vi.mock("@/server/db", () => ({
  getPrisma,
}));

vi.mock("@/server/auth/ownerSession", () => ({
  readOwnerSessionToken,
  requireOwnerSession,
}));

vi.mock("@/server/customers/customerQueryService", () => ({
  getCustomerDetail,
}));

import customerDetailHandler from "@/pages/api/owner/customers/[id]";

type ApiResponse = NextApiResponse<{ message?: string } | unknown>;

function createResponse() {
  const response = {
    setHeader: vi.fn(),
    status: vi.fn(),
    json: vi.fn(),
  };

  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);

  return response as unknown as ApiResponse;
}

function createRequest(activityPage?: string | string[]) {
  return {
    headers: {},
    method: "GET",
    query: {
      id: "membership_1",
      ...(activityPage === undefined ? {} : { activityPage }),
    },
  } as unknown as NextApiRequest;
}

beforeEach(() => {
  getCustomerDetail.mockReset();
  getCustomerDetail.mockResolvedValue({ id: "membership_1" });
});

describe("owner customer detail api", () => {
  it("uses activity page 1 by default", async () => {
    const response = createResponse();

    await customerDetailHandler(createRequest(), response);

    expect(getCustomerDetail).toHaveBeenCalledWith(
      expect.anything(),
      "business_1",
      "membership_1",
      1,
    );
    expect(response.status).toHaveBeenCalledWith(200);
  });

  it("passes a valid activity page to the service", async () => {
    const response = createResponse();

    await customerDetailHandler(createRequest("2"), response);

    expect(getCustomerDetail).toHaveBeenCalledWith(
      expect.anything(),
      "business_1",
      "membership_1",
      2,
    );
    expect(response.status).toHaveBeenCalledWith(200);
  });

  it.each([
    ["zero", "0"],
    ["negative", "-1"],
    ["non-numeric", "abc"],
    ["multiple", ["1", "2"]],
  ])("rejects %s activity page values", async (_name, activityPage) => {
    const response = createResponse();

    await customerDetailHandler(createRequest(activityPage), response);

    expect(getCustomerDetail).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(400);
  });
});
