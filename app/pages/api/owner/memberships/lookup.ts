import type { NextApiRequest, NextApiResponse } from "next";

import {
  readOwnerSessionToken,
  requireOwnerSession,
} from "@/server/auth/ownerSession";
import { getPrisma } from "@/server/db";
import { getMembershipProgress } from "@/server/stamps/stampService";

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

  const token = typeof request.query.token === "string" ? request.query.token : undefined;
  const query = typeof request.query.query === "string" ? request.query.query.trim() : undefined;
  if (!token && !query) {
    return response.status(400).json({ message: "Token o búsqueda requeridos" });
  }

  const memberships = await prisma.membership.findMany({
    where: {
      business: { ownerId: session.owner.id },
      ...(token
        ? { qrToken: token }
        : {
            customer: {
              OR: [
                { email: { contains: query, mode: "insensitive" } },
                { fullName: { contains: query, mode: "insensitive" } },
                { phoneNumber: { contains: query } },
              ],
            },
          }),
    },
    take: token ? 1 : 10,
    select: {
      id: true,
      customer: {
        select: {
          email: true,
          fullName: true,
          phoneCountryCode: true,
          phoneNumber: true,
        },
      },
      business: {
        select: {
          loyaltyProgram: {
            select: { requiredStamps: true },
          },
        },
      },
    },
  });

  const items = await Promise.all(memberships.map(async (membership) => {
    const progress = await getMembershipProgress(prisma, membership.id);
    return {
      currentStamps: progress.currentStamps,
      email: membership.customer.email,
      fullName: membership.customer.fullName,
      membershipId: membership.id,
      phone: `${membership.customer.phoneCountryCode} ${membership.customer.phoneNumber}`,
      requiredStamps: membership.business.loyaltyProgram?.requiredStamps ?? 0,
    };
  }));

  return response.status(200).json({ items });
}
