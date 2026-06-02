import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";

import { verifyPassword } from "@/server/auth/password";
import {
  createOwnerSession,
  serializeOwnerSessionCookie,
  toOwnerAuthResponse,
} from "@/server/auth/ownerSession";
import { getPrisma } from "@/server/db";
import {
  consumeAuthRateLimit,
  getClientIp,
} from "@/server/security/rateLimit";

const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(1),
});

type LoginResponse =
  | ReturnType<typeof toOwnerAuthResponse>
  | { message: string };

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse<LoginResponse>,
) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ message: "Method not allowed" });
  }

  const parsedBody = loginSchema.safeParse(request.body);

  if (!parsedBody.success) {
    return response.status(400).json({ message: "Invalid request body" });
  }

  const prisma = getPrisma();
  const { email, password } = parsedBody.data;
  const isAllowed = await consumeAuthRateLimit(prisma, {
    action: "login",
    email,
    ip: getClientIp(request),
  });
  if (!isAllowed) {
    return response.status(429).json({ message: "Too many login attempts" });
  }

  const owner = await prisma.owner.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      locale: true,
      business: {
        select: {
          id: true,
        },
      },
    },
  });

  if (!owner) {
    return response.status(401).json({ message: "Invalid email or password" });
  }

  const passwordMatches = await verifyPassword(password, owner.passwordHash);

  if (!passwordMatches) {
    return response.status(401).json({ message: "Invalid email or password" });
  }

  const session = await createOwnerSession(prisma, owner.id);

  response.setHeader("Set-Cookie", serializeOwnerSessionCookie(session.token));
  return response.status(200).json(toOwnerAuthResponse(owner));
}
