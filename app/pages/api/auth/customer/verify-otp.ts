import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";

import {
  createCustomerSession,
  serializeCustomerSessionCookie,
} from "@/server/customer/customerSession";
import { getPrisma } from "@/server/db";
import { verifyOtp } from "@/server/otp/otpService";

const verifySchema = z.object({
  challengeId: z.string().min(1),
  code: z.string().regex(/^\d{6}$/),
  membershipToken: z.string().min(1),
});

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ message: "Method not allowed" });
  }
  const parsedBody = verifySchema.safeParse(request.body);
  if (!parsedBody.success) {
    return response.status(400).json({ message: "Invalid request body" });
  }

  try {
    const prisma = getPrisma();
    const challenge = await verifyOtp(
      prisma,
      parsedBody.data.challengeId,
      parsedBody.data.code,
    );
    const customer = await prisma.customer.findUnique({
      where: { email: challenge.email },
    });
    if (!customer) {
      return response.status(404).json({ message: "Cliente no encontrado" });
    }
    const membership = await prisma.membership.findFirst({
      where: {
        customerId: customer.id,
        qrToken: parsedBody.data.membershipToken,
      },
    });
    if (!membership) {
      return response.status(404).json({ message: "Tarjeta no encontrada" });
    }
    const session = await createCustomerSession(prisma, customer.id);
    response.setHeader(
      "Set-Cookie",
      serializeCustomerSessionCookie(session.token),
    );
    return response.status(200).json({
      membershipToken: membership.qrToken,
    });
  } catch (error) {
    return response.status(400).json({
      message: error instanceof Error ? error.message : "OTP inválido",
    });
  }
}
