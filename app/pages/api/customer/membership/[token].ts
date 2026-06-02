import type { NextApiRequest, NextApiResponse } from "next";

import {
  readCustomerSessionToken,
  requireCustomerSession,
} from "@/server/customer/customerSession";
import { getPrisma } from "@/server/db";
import { buildMembershipQrUrl } from "@/lib/qr";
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
  const session = await requireCustomerSession(
    prisma,
    readCustomerSessionToken(request),
  );
  if (!session) {
    return response.status(401).json({ message: "Not authenticated" });
  }

  const membership = await prisma.membership.findFirst({
    where: {
      customerId: session.customer.id,
      qrToken: String(request.query.token ?? ""),
    },
    select: {
      qrToken: true,
      id: true,
      business: {
        select: {
          logoUrl: true,
          name: true,
          primaryColor: true,
          loyaltyProgram: {
            select: {
              requiredStamps: true,
              rewardText: true,
            },
          },
        },
      },
    },
  });
  if (!membership || !membership.business.loyaltyProgram) {
    return response.status(404).json({ message: "Tarjeta no encontrada" });
  }
  const progress = await getMembershipProgress(prisma, membership.id);

  return response.status(200).json({
    activity: progress.activity,
    businessName: membership.business.name,
    currentStamps: progress.currentStamps,
    logoUrl: membership.business.logoUrl,
    primaryColor: membership.business.primaryColor,
    qrValue: buildMembershipQrUrl(membership.qrToken),
    requiredStamps: membership.business.loyaltyProgram.requiredStamps,
    rewardText: membership.business.loyaltyProgram.rewardText,
  });
}
