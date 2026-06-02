import type { NextApiRequest, NextApiResponse } from "next";
import { afterEach, describe, expect, it, vi } from "vitest";

const { emailService } = vi.hoisted(() => ({
  emailService: {
    isTestMailboxEnabled: vi.fn(),
    readLatestOtp: vi.fn(),
  },
}));

vi.mock("@/server/email/emailService", () => emailService);

import mailboxHandler from "@/pages/api/test/mailbox";

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn(), setHeader: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response as unknown as NextApiResponse;
}

function createRequest(email = "client@example.com") {
  return {
    method: "GET",
    query: { email },
  } as unknown as NextApiRequest;
}

afterEach(() => {
  emailService.isTestMailboxEnabled.mockReset();
  emailService.readLatestOtp.mockReset();
});

describe("test mailbox api", () => {
  it("returns not found when E2E mailbox mode is disabled", async () => {
    emailService.isTestMailboxEnabled.mockReturnValue(false);
    const response = createResponse();

    await mailboxHandler(createRequest(), response);

    expect(response.status).toHaveBeenCalledWith(404);
  });

  it("returns the latest OTP when E2E mailbox mode is enabled", async () => {
    emailService.isTestMailboxEnabled.mockReturnValue(true);
    emailService.readLatestOtp.mockReturnValue("123456");
    const response = createResponse();

    await mailboxHandler(createRequest(), response);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({ code: "123456" });
  });
});
