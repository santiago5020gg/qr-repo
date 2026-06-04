import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";

import { registerCustomer } from "@/server/customer/customerService";
import {
  createEmailClient,
  isTestMailboxEnabled,
  sendOtpEmail,
} from "@/server/email/emailService";
import { getPrisma } from "@/server/db";
import { issueOtp } from "@/server/otp/otpService";

const registrationSchema = z.object({
  birthDay: z.number().int().min(1).max(31),
  birthMonth: z.number().int().min(1).max(12),
  birthYear: z.number().int().min(1900).max(new Date().getFullYear()),
  consent: z.boolean(),
  email: z.string().trim().email(),
  fullName: z.string().trim().min(1),
  locale: z.enum(["es", "en"]).default("es"),
  phoneCountryCode: z.string().trim().min(1),
  phoneNumber: z.string().trim().min(1),
});

function getBirthDate(year: number, month: number, day: number) {
  const birthDate = new Date(Date.UTC(year, month - 1, day));
  return birthDate.getUTCFullYear() === year &&
    birthDate.getUTCMonth() === month - 1 &&
    birthDate.getUTCDate() === day
    ? birthDate
    : null;
}

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ message: "Method not allowed" });
  }

  const parsedBody = registrationSchema.safeParse(request.body);
  if (!parsedBody.success) {
    return response.status(400).json({ message: "Invalid request body" });
  }
  if (!parsedBody.data.consent) {
    return response.status(400).json({
      message: "Debes aceptar el tratamiento de datos personales",
    });
  }

  const birthDate = getBirthDate(
    parsedBody.data.birthYear,
    parsedBody.data.birthMonth,
    parsedBody.data.birthDay,
  );
  if (!birthDate) {
    return response.status(400).json({ message: "Fecha de nacimiento inválida" });
  }

  try {
    const prisma = getPrisma();
    const { customer, membership } = await registerCustomer(
      prisma,
      String(request.query.token ?? ""),
      {
        birthDate,
        consentedAt: new Date(),
        email: parsedBody.data.email,
        fullName: parsedBody.data.fullName,
        locale: parsedBody.data.locale,
        phoneCountryCode: parsedBody.data.phoneCountryCode,
        phoneNumber: parsedBody.data.phoneNumber,
      },
    );
    const challenge = await issueOtp(prisma, customer.email);
    await sendOtpEmail(prisma, createEmailClient(), customer, challenge.code);
    return response.status(201).json({
      challengeId: challenge.id,
      membershipToken: membership.qrToken,
      ...(isTestMailboxEnabled() ? { testOtpCode: challenge.code } : {}),
    });
  } catch (error) {
    return response.status(400).json({
      message: error instanceof Error ? error.message : "No se pudo registrar",
    });
  }
}
