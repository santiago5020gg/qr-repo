import type { NextApiRequest, NextApiResponse } from "next";

import {
  clearOwnerSessionCookie,
  deleteOwnerSession,
  readOwnerSessionToken,
} from "@/server/auth/ownerSession";
import { getPrisma } from "@/server/db";

type LogoutResponse = null | { message: string };

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse<LogoutResponse>,
) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ message: "Method not allowed" });
  }

  const prisma = getPrisma();
  await deleteOwnerSession(prisma, readOwnerSessionToken(request));
  response.setHeader("Set-Cookie", clearOwnerSessionCookie());
  return response.status(204).end();
}
