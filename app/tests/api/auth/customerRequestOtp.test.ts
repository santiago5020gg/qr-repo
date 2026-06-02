import type { NextApiRequest, NextApiResponse } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { emailService, getPrisma, otpService, prisma, rateLimit } = vi.hoisted(() => {
  const prisma = {
    customer: {
      findUnique: vi.fn(),
    },
  };
  return {
    emailService: { createEmailClient: vi.fn(), sendOtpEmail: vi.fn() },
    getPrisma: vi.fn(() => prisma),
    otpService: { issueOtp: vi.fn() },
    prisma,
    rateLimit: {
      consumeAuthRateLimit: vi.fn(async () => true),
      getClientIp: vi.fn(() => "127.0.0.1"),
    },
  };
});

vi.mock("@/server/db", () => ({ getPrisma }));
vi.mock("@/server/email/emailService", () => emailService);
vi.mock("@/server/otp/otpService", () => ({
  issueOtp: otpService.issueOtp,
  normalizeCustomerEmail: (email: string) => email.trim().toLowerCase(),
}));
vi.mock("@/server/security/rateLimit", () => rateLimit);

import requestOtp from "@/pages/api/auth/customer/request-otp";

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn(), setHeader: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response as unknown as NextApiResponse;
}

function createRequest() {
  return {
    body: { email: "Client@Example.com" },
    headers: {},
    method: "POST",
  } as NextApiRequest;
}

beforeEach(() => {
  prisma.customer.findUnique.mockReset();
  rateLimit.consumeAuthRateLimit.mockReset();
  rateLimit.consumeAuthRateLimit.mockResolvedValue(true);
});

describe("customer request OTP api", () => {
  it("returns 429 when the OTP rate limit is exhausted", async () => {
    rateLimit.consumeAuthRateLimit.mockResolvedValueOnce(false);
    const response = createResponse();

    await requestOtp(createRequest(), response);

    expect(response.status).toHaveBeenCalledWith(429);
    expect(prisma.customer.findUnique).not.toHaveBeenCalled();
  });
});
