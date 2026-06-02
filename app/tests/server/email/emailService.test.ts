import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma, resend } = vi.hoisted(() => ({
  prisma: {
    notification: {
      create: vi.fn(),
      update: vi.fn(),
    },
  },
  resend: {
    emails: {
      send: vi.fn(),
    },
  },
}));

import { sendOtpEmail, sendStampAddedEmail } from "@/server/email/emailService";

const customer = {
  email: "client@example.com",
  fullName: "Ana Clienta",
  id: "customer_1",
  locale: "es",
};

beforeEach(() => {
  process.env.EMAIL_FROM = "Loyalty App <no-reply@example.com>";
  prisma.notification.create.mockReset();
  prisma.notification.update.mockReset();
  resend.emails.send.mockReset();
  prisma.notification.create.mockResolvedValue({ id: "notification_1" });
});

describe("email service", () => {
  it("records a failed OTP email without hiding the provider error", async () => {
    resend.emails.send.mockRejectedValue(new Error("provider unavailable"));

    await expect(
      sendOtpEmail(prisma as never, resend as never, customer, "123456"),
    ).rejects.toThrow("provider unavailable");
    expect(prisma.notification.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ status: "PENDING", type: "OTP" }),
    });
    expect(prisma.notification.update).toHaveBeenCalledWith({
      where: { id: "notification_1" },
      data: {
        error: "provider unavailable",
        status: "FAILED",
      },
    });
  });

  it("records a sent OTP email", async () => {
    resend.emails.send.mockResolvedValue({ data: { id: "email_1" } });

    await sendOtpEmail(prisma as never, resend as never, customer, "123456");

    expect(resend.emails.send).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: expect.stringContaining("código"),
        to: "client@example.com",
      }),
    );
    expect(prisma.notification.update).toHaveBeenCalledWith({
      where: { id: "notification_1" },
      data: { status: "SENT" },
    });
  });

  it("records a failed stamp email without hiding the provider error", async () => {
    resend.emails.send.mockRejectedValue(new Error("provider unavailable"));

    await expect(
      sendStampAddedEmail(prisma as never, resend as never, customer),
    ).rejects.toThrow("provider unavailable");
    expect(prisma.notification.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ status: "PENDING", type: "STAMP_ADDED" }),
    });
    expect(prisma.notification.update).toHaveBeenCalledWith({
      where: { id: "notification_1" },
      data: {
        error: "provider unavailable",
        status: "FAILED",
      },
    });
  });
});
