import { createHash, randomBytes } from "node:crypto";

import { parse, serialize } from "cookie";
import type { NextApiRequest } from "next";

import type { PrismaClient } from "@/generated/prisma/client";

const OWNER_SESSION_COOKIE = "owner_session";
const OWNER_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const OWNER_SESSION_MAX_AGE_MS = OWNER_SESSION_MAX_AGE_SECONDS * 1000;

export type OwnerAuthOwner = {
  id: string;
  email: string;
  locale: string;
};

export type OwnerAuthResponse = {
  owner: OwnerAuthOwner;
  businessConfigured: boolean;
};

type OwnerWithBusiness = {
  id: string;
  email: string;
  locale: string;
  business?: { id: string } | null;
};

type OwnerSessionWithOwner = {
  id: string;
  tokenHash: string;
  ownerId: string;
  expiresAt: Date;
  owner: OwnerWithBusiness;
};

function isProduction() {
  return process.env.NODE_ENV === "production";
}

export function generateOwnerSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function hashOwnerSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function serializeOwnerSessionCookie(token: string) {
  return serialize(OWNER_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    maxAge: OWNER_SESSION_MAX_AGE_SECONDS,
  });
}

export function clearOwnerSessionCookie() {
  return serialize(OWNER_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function readOwnerSessionToken(request: Pick<NextApiRequest, "headers">) {
  const cookieHeader = request.headers.cookie;

  if (!cookieHeader) {
    return undefined;
  }

  return parse(cookieHeader)[OWNER_SESSION_COOKIE] || undefined;
}

export async function createOwnerSession(
  prisma: PrismaClient,
  ownerId: string,
) {
  const token = generateOwnerSessionToken();
  const tokenHash = hashOwnerSessionToken(token);
  const expiresAt = new Date(Date.now() + OWNER_SESSION_MAX_AGE_MS);

  await prisma.ownerSession.create({
    data: {
      tokenHash,
      ownerId,
      expiresAt,
    },
  });

  return {
    token,
    tokenHash,
    expiresAt,
  };
}

export async function findValidOwnerSession(
  prisma: PrismaClient,
  token: string | undefined,
) {
  if (!token) {
    return null;
  }

  const tokenHash = hashOwnerSessionToken(token);

  return prisma.ownerSession.findFirst({
    where: {
      tokenHash,
      expiresAt: {
        gt: new Date(),
      },
    },
    select: {
      id: true,
      tokenHash: true,
      ownerId: true,
      expiresAt: true,
      owner: {
        select: {
          id: true,
          email: true,
          locale: true,
          business: {
            select: {
              id: true,
            },
          },
        },
      },
    },
  }) as Promise<OwnerSessionWithOwner | null>;
}

export async function requireOwnerSession(
  prisma: PrismaClient,
  token: string | undefined,
) {
  return findValidOwnerSession(prisma, token);
}

export async function deleteOwnerSession(
  prisma: PrismaClient,
  token: string | undefined,
) {
  if (!token) {
    return;
  }

  await prisma.ownerSession.deleteMany({
    where: {
      tokenHash: hashOwnerSessionToken(token),
    },
  });
}

export function toOwnerAuthResponse(owner: OwnerWithBusiness): OwnerAuthResponse {
  return {
    owner: {
      id: owner.id,
      email: owner.email,
      locale: owner.locale,
    },
    businessConfigured: Boolean(owner.business),
  };
}
