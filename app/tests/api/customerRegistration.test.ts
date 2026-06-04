import type { NextApiRequest, NextApiResponse } from "next";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { customerService, getPrisma, otpService, emailService } = vi.hoisted(() => ({
  customerService: { registerCustomer: vi.fn() },
  emailService: {
    createEmailClient: vi.fn(),
    isTestMailboxEnabled: vi.fn(() => false),
    sendOtpEmail: vi.fn(),
  },
  getPrisma: vi.fn(() => ({})),
  otpService: { issueOtp: vi.fn() },
}));

vi.mock("@/server/db", () => ({ getPrisma }));
vi.mock("@/server/customer/customerService", () => customerService);
vi.mock("@/server/email/emailService", () => emailService);
vi.mock("@/server/otp/otpService", () => otpService);

import registerHandler from "@/pages/api/public/register/[token]";

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn(), setHeader: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response as unknown as NextApiResponse;
}

function createRequest(body: Record<string, unknown>) {
  return {
    body,
    method: "POST",
    query: { token: "business-token" },
  } as unknown as NextApiRequest;
}

const validCustomer = {
  birthDay: 20,
  birthMonth: 5,
  birthYear: 1990,
  consent: true,
  email: "client@example.com",
  fullName: "Ana Clienta",
  locale: "es",
  phoneCountryCode: "+507",
  phoneNumber: "60000000",
};

beforeEach(() => {
  customerService.registerCustomer.mockReset();
  emailService.createEmailClient.mockReset();
  emailService.isTestMailboxEnabled.mockReset();
  emailService.isTestMailboxEnabled.mockReturnValue(false);
  emailService.sendOtpEmail.mockReset();
  otpService.issueOtp.mockReset();
});

describe("customer registration api", () => {
  it("rejects registration without Law 81 consent", async () => {
    const response = createResponse();
    await registerHandler(
      createRequest({ ...validCustomer, consent: false }),
      response,
    );

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      message: "Debes aceptar el tratamiento de datos personales",
    });
  });

  it("registers a customer and sends an OTP", async () => {
    customerService.registerCustomer.mockResolvedValue({
      customer: { email: "client@example.com", id: "customer_1" },
      membership: { qrToken: "membership-token" },
    });
    otpService.issueOtp.mockResolvedValue({ code: "123456", id: "otp_1" });

    const response = createResponse();
    await registerHandler(createRequest(validCustomer), response);

    expect(emailService.sendOtpEmail).toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith({
      challengeId: "otp_1",
      membershipToken: "membership-token",
    });
  });

  it("returns the OTP only when the local test mailbox is enabled", async () => {
    emailService.isTestMailboxEnabled.mockReturnValue(true);
    customerService.registerCustomer.mockResolvedValue({
      customer: { email: "client@example.com", id: "customer_1" },
      membership: { qrToken: "membership-token" },
    });
    otpService.issueOtp.mockResolvedValue({ code: "123456", id: "otp_1" });

    const response = createResponse();
    await registerHandler(createRequest(validCustomer), response);

    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith({
      challengeId: "otp_1",
      membershipToken: "membership-token",
      testOtpCode: "123456",
    });
  });
});
