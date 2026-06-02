import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";

import { createEmailClient, sendOtpEmail } from "@/server/email/emailService";
import { getPrisma } from "@/server/db";
import { issueOtp, normalizeCustomerEmail } from "@/server/otp/otpService";
import {
  consumeAuthRateLimit,
  getClientIp,
} from "@/server/security/rateLimit";

const requestSchema = z.object({ email: z.string().trim().email() });

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ message: "Method not allowed" });
  }
  const parsedBody = requestSchema.safeParse(request.body);
  if (!parsedBody.success) {
    return response.status(400).json({ message: "Invalid request body" });
  }

  const prisma = getPrisma();
  const email = normalizeCustomerEmail(parsedBody.data.email);
  const isAllowed = await consumeAuthRateLimit(prisma, {
    action: "otp",
    email,
    ip: getClientIp(request),
  });
  if (!isAllowed) {
    return response.status(429).json({ message: "Too many OTP requests" });
  }
  const customer = await prisma.customer.findUnique({
    where: { email },
  });
  if (!customer) {
    return response.status(404).json({ message: "Cliente no encontrado" });
  }
  const challenge = await issueOtp(prisma, customer.email);
  await sendOtpEmail(prisma, createEmailClient(), customer, challenge.code);
  return response.status(201).json({ challengeId: challenge.id });
}
