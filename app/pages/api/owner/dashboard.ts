import type { NextApiRequest, NextApiResponse } from "next";

import {
  readOwnerSessionToken,
  requireOwnerSession,
} from "@/server/auth/ownerSession";
import { getDashboardMetrics } from "@/server/dashboard/dashboardService";
import { getPrisma } from "@/server/db";

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ message: "Method not allowed" });
  }

  const prisma = getPrisma();
  const session = await requireOwnerSession(
    prisma,
    readOwnerSessionToken(request),
  );
  if (!session) {
    return response.status(401).json({ message: "Not authenticated" });
  }

  const business = await prisma.business.findUnique({
    where: { ownerId: session.owner.id },
    select: {
      id: true,
      loyaltyProgram: {
        select: {
          requiredStamps: true,
          rewardText: true,
        },
      },
    },
  });
  if (!business?.loyaltyProgram) {
    return response.status(404).json({ message: "Business not configured" });
  }

  return response.status(200).json({
    metrics: await getDashboardMetrics(prisma, business.id),
    program: business.loyaltyProgram,
  });
}
