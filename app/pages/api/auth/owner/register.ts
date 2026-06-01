import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";

import { hashPassword } from "@/server/auth/password";
import {
  createOwnerSession,
  serializeOwnerSessionCookie,
  toOwnerAuthResponse,
} from "@/server/auth/ownerSession";
import { getPrisma } from "@/server/db";

const registerSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(8),
  locale: z.enum(["es", "en"]),
});

type RegisterResponse =
  | ReturnType<typeof toOwnerAuthResponse>
  | { message: string };

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse<RegisterResponse>,
) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ message: "Method not allowed" });
  }

  const parsedBody = registerSchema.safeParse(request.body);

  if (!parsedBody.success) {
    return response.status(400).json({ message: "Invalid request body" });
  }

  const { email, password, locale } = parsedBody.data;
  const prisma = getPrisma();

  try {
    const passwordHash = await hashPassword(password);
    const owner = await prisma.owner.create({
      data: {
        email,
        passwordHash,
        locale,
      },
      select: {
        id: true,
        email: true,
        locale: true,
      },
    });

    const session = await createOwnerSession(prisma, owner.id);

    response.setHeader("Set-Cookie", serializeOwnerSessionCookie(session.token));
    return response.status(201).json({
      ...toOwnerAuthResponse({ ...owner, business: null }),
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return response.status(409).json({ message: "Email already registered" });
    }

    throw error;
  }
}
