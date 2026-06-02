import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: {
    otpChallenge: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

import { issueOtp, verifyOtp } from "@/server/otp/otpService";

const now = new Date("2026-06-02T12:00:00.000Z");

beforeEach(() => {
  process.env.OTP_SECRET = "test-secret";
  prisma.otpChallenge.create.mockReset();
  prisma.otpChallenge.findUnique.mockReset();
  prisma.otpChallenge.update.mockReset();
});

describe("otp service", () => {
  it("issues a normalized six-digit OTP that expires after ten minutes", async () => {
    prisma.otpChallenge.create.mockImplementationOnce(({ data }) => ({
      id: "otp_1",
      ...data,
    }));

    const challenge = await issueOtp(prisma as never, " CLIENT@Example.com ", now);

    expect(challenge.code).toMatch(/^\d{6}$/);
    expect(prisma.otpChallenge.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        email: "client@example.com",
        expiresAt: new Date("2026-06-02T12:10:00.000Z"),
      }),
    });
    expect(prisma.otpChallenge.create.mock.calls[0][0].data.codeHash).not.toBe(
      challenge.code,
    );
  });

  it("rejects an OTP after five failed attempts", async () => {
    prisma.otpChallenge.findUnique.mockResolvedValue({
      attempts: 5,
      codeHash: "unused",
      expiresAt: new Date("2026-06-02T12:10:00.000Z"),
      id: "otp_1",
      usedAt: null,
    });

    await expect(
      verifyOtp(prisma as never, "otp_1", "123456", now),
    ).rejects.toThrow("OTP bloqueado");
  });

  it("increments attempts when the OTP is invalid", async () => {
    prisma.otpChallenge.findUnique.mockResolvedValue({
      attempts: 0,
      codeHash: "invalid-hash",
      expiresAt: new Date("2026-06-02T12:10:00.000Z"),
      id: "otp_1",
      usedAt: null,
    });

    await expect(
      verifyOtp(prisma as never, "otp_1", "000000", now),
    ).rejects.toThrow("OTP inválido");
    expect(prisma.otpChallenge.update).toHaveBeenCalledWith({
      where: { id: "otp_1" },
      data: { attempts: { increment: 1 } },
    });
  });

  it("rejects an OTP after ten minutes", async () => {
    prisma.otpChallenge.findUnique.mockResolvedValue({
      attempts: 0,
      codeHash: "unused",
      expiresAt: new Date("2026-06-02T12:10:00.000Z"),
      id: "otp_1",
      usedAt: null,
    });

    await expect(
      verifyOtp(prisma as never, "otp_1", "123456", new Date("2026-06-02T12:11:00.000Z")),
    ).rejects.toThrow("OTP expirado");
  });

  it("marks a valid OTP as used", async () => {
    const issued = await issueOtp(
      {
        otpChallenge: {
          create: vi.fn(({ data }) => ({ id: "otp_1", ...data })),
        },
      } as never,
      "client@example.com",
      now,
    );
    prisma.otpChallenge.findUnique.mockResolvedValue({
      attempts: 0,
      codeHash: issued.codeHash,
      expiresAt: new Date("2026-06-02T12:10:00.000Z"),
      id: "otp_1",
      usedAt: null,
    });

    await expect(
      verifyOtp(prisma as never, "otp_1", issued.code, now),
    ).resolves.toEqual(expect.objectContaining({ id: "otp_1" }));
    expect(prisma.otpChallenge.update).toHaveBeenCalledWith({
      where: { id: "otp_1" },
      data: { usedAt: now },
    });
  });
});
