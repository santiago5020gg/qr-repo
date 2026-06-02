import { afterEach, describe, expect, it, vi } from "vitest";

import {
  clearTestMailbox,
  createEmailClient,
  isTestMailboxEnabled,
  readLatestOtp,
  sendOtpEmail,
} from "@/server/email/emailService";

const prisma = {
  notification: {
    create: vi.fn().mockResolvedValue({ id: "notification_1" }),
    update: vi.fn().mockResolvedValue({}),
  },
};

const resend = {
  emails: {
    send: vi.fn().mockResolvedValue({ data: { id: "email_1" } }),
  },
};

const customer = {
  email: "client@example.com",
  fullName: "Ana Clienta",
  id: "customer_1",
  locale: "es",
};

afterEach(() => {
  delete process.env.E2E_MAILBOX_ENABLED;
  vi.unstubAllEnvs();
  clearTestMailbox();
  prisma.notification.create.mockClear();
  prisma.notification.update.mockClear();
  resend.emails.send.mockClear();
});

describe("E2E mailbox", () => {
  it("exposes OTP only when E2E mailbox mode is enabled", async () => {
    process.env.E2E_MAILBOX_ENABLED = "true";

    await sendOtpEmail(prisma as never, resend as never, customer, "123456");

    expect(readLatestOtp(customer.email)).toBe("123456");
    expect(resend.emails.send).not.toHaveBeenCalled();
  });

  it("creates an email client without a Resend API key in mailbox mode", () => {
    process.env.E2E_MAILBOX_ENABLED = "true";
    delete process.env.RESEND_API_KEY;

    expect(() => createEmailClient()).not.toThrow();
  });

  it("does not expose OTP when mailbox mode is disabled", async () => {
    await sendOtpEmail(prisma as never, resend as never, customer, "123456");

    expect(readLatestOtp(customer.email)).toBeNull();
    expect(resend.emails.send).toHaveBeenCalledOnce();
  });

  it("keeps mailbox mode disabled in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.E2E_MAILBOX_ENABLED = "true";

    expect(isTestMailboxEnabled()).toBe(false);
  });
});
