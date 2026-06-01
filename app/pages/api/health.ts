import type { NextApiRequest, NextApiResponse } from "next";

import { getPrisma } from "@/server/db";

type HealthResponse =
  | { status: "ok" }
  | {
      message: string;
    };

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse<HealthResponse>,
) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ message: "Method not allowed" });
  }

  try {
    const prisma = getPrisma();
    await prisma.$queryRaw`SELECT 1`;
    return response.status(200).json({ status: "ok" });
  } catch {
    return response.status(503).json({ message: "Database unavailable" });
  }
}
