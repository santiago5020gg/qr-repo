import type { NextApiRequest, NextApiResponse } from "next";

import {
  findValidOwnerSession,
  readOwnerSessionToken,
  toOwnerAuthResponse,
} from "@/server/auth/ownerSession";
import { getPrisma } from "@/server/db";

type MeResponse =
  | ReturnType<typeof toOwnerAuthResponse>
  | { message: string };

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse<MeResponse>,
) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ message: "Method not allowed" });
  }

  const prisma = getPrisma();
  const session = await findValidOwnerSession(
    prisma,
    readOwnerSessionToken(request),
  );

  if (!session) {
    return response.status(401).json({ message: "Not authenticated" });
  }

  return response.status(200).json(toOwnerAuthResponse(session.owner));
}
