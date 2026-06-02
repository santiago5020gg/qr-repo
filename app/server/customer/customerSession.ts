import { createHash, randomBytes } from "node:crypto";

import { parse, serialize } from "cookie";
import type { NextApiRequest } from "next";

import type { PrismaClient } from "@/generated/prisma/client";

const CUSTOMER_SESSION_COOKIE = "customer_session";
const CUSTOMER_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const CUSTOMER_SESSION_MAX_AGE_MS = CUSTOMER_SESSION_MAX_AGE_SECONDS * 1000;

function hashCustomerSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function readCustomerSessionToken(
  request: Pick<NextApiRequest, "headers">,
) {
  const cookieHeader = request.headers.cookie;
  return cookieHeader
    ? parse(cookieHeader)[CUSTOMER_SESSION_COOKIE] || undefined
    : undefined;
}

export function serializeCustomerSessionCookie(token: string) {
  return serialize(CUSTOMER_SESSION_COOKIE, token, {
    httpOnly: true,
    maxAge: CUSTOMER_SESSION_MAX_AGE_SECONDS,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function createCustomerSession(
  prisma: Pick<PrismaClient, "customerSession">,
  customerId: string,
) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + CUSTOMER_SESSION_MAX_AGE_MS);
  await prisma.customerSession.create({
    data: {
      customerId,
      expiresAt,
      tokenHash: hashCustomerSessionToken(token),
    },
  });
  return { expiresAt, token };
}

export async function requireCustomerSession(
  prisma: Pick<PrismaClient, "customerSession">,
  token: string | undefined,
) {
  if (!token) {
    return null;
  }

  return prisma.customerSession.findFirst({
    where: {
      expiresAt: { gt: new Date() },
      tokenHash: hashCustomerSessionToken(token),
    },
    select: {
      customer: {
        select: { id: true },
      },
    },
  });
}
