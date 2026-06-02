import { createHash, randomInt } from "node:crypto";

import type { PrismaClient } from "@/generated/prisma/client";

type OtpPrisma = Pick<PrismaClient, "otpChallenge">;

const OTP_EXPIRATION_MS = 10 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

function getOtpSecret() {
  const secret = process.env.OTP_SECRET;

  if (!secret) {
    throw new Error("OTP_SECRET is not configured");
  }

  return secret;
}

function hashOtp(code: string) {
  return createHash("sha256")
    .update(`${code}:${getOtpSecret()}`)
    .digest("hex");
}

export function normalizeCustomerEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function issueOtp(
  prisma: OtpPrisma,
  email: string,
  now = new Date(),
) {
  const code = String(randomInt(100000, 1000000));
  const codeHash = hashOtp(code);
  const expiresAt = new Date(now.getTime() + OTP_EXPIRATION_MS);
  const challenge = await prisma.otpChallenge.create({
    data: {
      email: normalizeCustomerEmail(email),
      codeHash,
      expiresAt,
    },
  });

  return {
    ...challenge,
    code,
  };
}

export async function verifyOtp(
  prisma: OtpPrisma,
  challengeId: string,
  code: string,
  now = new Date(),
) {
  const challenge = await prisma.otpChallenge.findUnique({
    where: { id: challengeId },
  });

  if (!challenge) {
    throw new Error("OTP inválido");
  }

  if (challenge.usedAt) {
    throw new Error("OTP ya utilizado");
  }

  if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
    throw new Error("OTP bloqueado");
  }

  if (challenge.expiresAt <= now) {
    throw new Error("OTP expirado");
  }

  if (challenge.codeHash !== hashOtp(code)) {
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { attempts: { increment: 1 } },
    });
    throw new Error("OTP inválido");
  }

  await prisma.otpChallenge.update({
    where: { id: challenge.id },
    data: { usedAt: now },
  });

  return challenge;
}
