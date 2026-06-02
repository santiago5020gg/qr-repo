import type { NextApiRequest, NextApiResponse } from "next";

import {
  readOwnerSessionToken,
  requireOwnerSession,
} from "@/server/auth/ownerSession";
import { getPrisma } from "@/server/db";
import {
  createEmailClient,
  sendRewardCompletedEmail,
  sendStampAddedEmail,
} from "@/server/email/emailService";
import { stampMutationSchema } from "@/server/stamps/stampSchemas";
import { addStamp, removeStamp } from "@/server/stamps/stampService";

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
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

  const parsedBody = stampMutationSchema.safeParse(request.body);
  if (!parsedBody.success) {
    return response.status(400).json({ message: "Invalid request body" });
  }

  try {
    const input = {
      membershipId: String(request.query.id ?? ""),
      ownerId: session.owner.id,
    };
    const result = parsedBody.data.action === "ADD"
      ? await addStamp(prisma, input)
      : await removeStamp(prisma, input);

    if (parsedBody.data.action === "ADD") {
      const membership = await prisma.membership.findUnique({
        where: { id: input.membershipId },
        select: {
          customer: {
            select: {
              email: true,
              fullName: true,
              id: true,
              locale: true,
            },
          },
        },
      });
      if (membership) {
        try {
          const emailClient = createEmailClient();
          if (result.completedReward) {
            await sendRewardCompletedEmail(
              prisma,
              emailClient,
              membership.customer,
              result.completedReward.rewardText,
            );
          } else {
            await sendStampAddedEmail(prisma, emailClient, membership.customer);
          }
        } catch {
          // Notification persistence records the failure; stamps stay committed.
        }
      }
    }

    return response.status(200).json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Stamp update failed";
    const status = message === "Membresía no encontrada" ? 404 : 400;
    return response.status(status).json({ message });
  }
}
