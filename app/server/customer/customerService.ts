import { randomBytes } from "node:crypto";

import type { PrismaClient } from "@/generated/prisma/client";
import { normalizeCustomerEmail } from "@/server/otp/otpService";

type CustomerPrisma = Pick<PrismaClient, "business" | "customer" | "membership">;

export type CustomerRegistrationInput = {
  birthDate: Date;
  consentedAt: Date;
  email: string;
  fullName: string;
  locale: "es" | "en";
  phoneCountryCode: string;
  phoneNumber: string;
};

export async function getPublicBusiness(
  prisma: Pick<PrismaClient, "business">,
  registrationToken: string,
) {
  return prisma.business.findUnique({
    where: { registrationToken },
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
  });
}

export async function registerCustomer(
  prisma: CustomerPrisma,
  registrationToken: string,
  input: CustomerRegistrationInput,
) {
  const business = await prisma.business.findUnique({
    where: { registrationToken },
    select: { id: true },
  });

  if (!business) {
    throw new Error("Negocio no encontrado");
  }

  const email = normalizeCustomerEmail(input.email);
  const customer = await prisma.customer.upsert({
    where: { email },
    create: {
      ...input,
      email,
    },
    update: {
      birthDate: input.birthDate,
      consentedAt: input.consentedAt,
      fullName: input.fullName,
      locale: input.locale,
      phoneCountryCode: input.phoneCountryCode,
      phoneNumber: input.phoneNumber,
    },
  });
  const membership = await prisma.membership.upsert({
    where: {
      customerId_businessId: {
        businessId: business.id,
        customerId: customer.id,
      },
    },
    create: {
      businessId: business.id,
      customerId: customer.id,
      qrToken: randomBytes(32).toString("base64url"),
    },
    update: {},
  });

  return { customer, membership };
}
