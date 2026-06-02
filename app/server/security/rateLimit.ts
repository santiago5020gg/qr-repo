import { createHash } from "node:crypto";

import type { NextApiRequest } from "next";

type RateLimitBucket = {
  count: number;
  key: string;
  windowEndsAt: Date;
};

type RateLimitTransaction = {
  rateLimitBucket: {
    create: (input: {
      data: { count: number; key: string; windowEndsAt: Date };
    }) => Promise<RateLimitBucket>;
    findUnique: (input: {
      where: { key: string };
    }) => Promise<RateLimitBucket | null>;
    update: (input: {
      data: { count: number; windowEndsAt?: Date };
      where: { key: string };
    }) => Promise<RateLimitBucket>;
  };
};

type RateLimitPrisma = {
  $transaction: <T>(
    callback: (transaction: RateLimitTransaction) => Promise<T>,
    options: { isolationLevel: "Serializable" },
  ) => Promise<T>;
};

type ConsumeRateLimitInput = {
  action: "login" | "otp";
  identity: string;
  limit: number;
  now?: Date;
  windowMs: number;
};

const MAX_TRANSACTION_ATTEMPTS = 3;

function buildBucketKey(action: string, identity: string) {
  const identityHash = createHash("sha256").update(identity).digest("hex");
  return `${action}:${identityHash}`;
}

function isRetryableConflict(error: unknown) {
  return typeof error === "object"
    && error !== null
    && "code" in error
    && (error.code === "P2002" || error.code === "P2034");
}

export async function consumeRateLimit(
  prisma: RateLimitPrisma,
  input: ConsumeRateLimitInput,
) {
  const now = input.now ?? new Date();
  const key = buildBucketKey(input.action, input.identity);
  const nextWindowEndsAt = new Date(now.getTime() + input.windowMs);

  for (let attempt = 1; attempt <= MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
    try {
      const bucket = await prisma.$transaction(async (transaction) => {
        const current = await transaction.rateLimitBucket.findUnique({
          where: { key },
        });
        if (!current) {
          return transaction.rateLimitBucket.create({
            data: {
              count: 1,
              key,
              windowEndsAt: nextWindowEndsAt,
            },
          });
        }
        if (current.windowEndsAt <= now) {
          return transaction.rateLimitBucket.update({
            where: { key },
            data: {
              count: 1,
              windowEndsAt: nextWindowEndsAt,
            },
          });
        }
        return transaction.rateLimitBucket.update({
          where: { key },
          data: { count: current.count + 1 },
        });
      }, { isolationLevel: "Serializable" });

      return bucket.count <= input.limit;
    } catch (error) {
      if (attempt === MAX_TRANSACTION_ATTEMPTS || !isRetryableConflict(error)) {
        throw error;
      }
    }
  }
  return false;
}

export function getClientIp(request: NextApiRequest) {
  const forwardedFor = request.headers["x-forwarded-for"];
  const value = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor;
  return value?.split(",")[0]?.trim() || request.socket.remoteAddress || "unknown";
}

export function consumeAuthRateLimit(
  prisma: RateLimitPrisma,
  input: {
    action: "login" | "otp";
    email: string;
    ip: string;
  },
) {
  const identity = `${input.email.trim().toLowerCase()}|${input.ip}`;
  if (input.action === "login") {
    return consumeRateLimit(prisma, {
      action: input.action,
      identity,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
  }
  return consumeRateLimit(prisma, {
    action: input.action,
    identity,
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });
}
