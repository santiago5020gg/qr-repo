import { randomBytes } from "node:crypto";

import { put } from "@vercel/blob";
import type { PrismaClient } from "@/generated/prisma/client";

import {
  businessCreateSchema,
  businessUpdateSchema,
  type BusinessCreateInput,
  type BusinessUpdateInput,
} from "@/server/business/businessSchemas";
import { normalizeInstagram } from "@/server/business/instagram";

type BusinessPrisma = Pick<PrismaClient, "business">;

function normalizeLogoUrl(logoUrl: string | null | undefined) {
  return logoUrl ?? undefined;
}

function normalizeInstagramForStorage(value: string) {
  const handlePattern = /^[A-Za-z0-9._]{1,30}$/;

  if (handlePattern.test(value)) {
    return value;
  }

  return normalizeInstagram(value);
}

export async function getBusinessForOwner(
  prisma: BusinessPrisma,
  ownerId: string,
) {
  return prisma.business.findUnique({
    where: {
      ownerId,
    },
    include: {
      loyaltyProgram: true,
    },
  });
}

export async function createBusiness(
  prisma: BusinessPrisma,
  ownerId: string,
  input: BusinessCreateInput,
) {
  const data = businessCreateSchema.parse(input);
  const registrationToken = randomBytes(32).toString("base64url");

  return prisma.business.create({
    data: {
      address: data.address,
      contactEmail: data.contactEmail,
      instagram: normalizeInstagramForStorage(data.instagram),
      logoUrl: normalizeLogoUrl(data.logoUrl),
      name: data.name,
      ownerId,
      phoneCountryCode: data.phoneCountryCode,
      phoneNumber: data.phoneNumber,
      primaryColor: data.primaryColor,
      registrationToken,
      loyaltyProgram: {
        create: {
          requiredStamps: data.requiredStamps,
          rewardText: data.rewardText,
        },
      },
    },
    include: {
      loyaltyProgram: true,
    },
  });
}

export async function updateBusiness(
  prisma: BusinessPrisma,
  ownerId: string,
  input: BusinessUpdateInput,
) {
  const data = businessUpdateSchema.parse(input);

  return prisma.business.update({
    where: {
      ownerId,
    },
    data: {
      address: data.address,
      contactEmail: data.contactEmail,
      instagram: normalizeInstagramForStorage(data.instagram),
      logoUrl: normalizeLogoUrl(data.logoUrl),
      name: data.name,
      phoneCountryCode: data.phoneCountryCode,
      phoneNumber: data.phoneNumber,
      primaryColor: data.primaryColor,
      loyaltyProgram: {
        upsert: {
          create: {
            requiredStamps: data.requiredStamps,
            rewardText: data.rewardText,
          },
          update: {
            requiredStamps: data.requiredStamps,
            rewardText: data.rewardText,
          },
        },
      },
    },
    include: {
      loyaltyProgram: true,
    },
  });
}

export async function uploadBusinessLogo(
  file: Blob & { name?: string },
  ownerId: string,
) {
  const safeFileName = file.name?.replace(/[^a-zA-Z0-9._-]/g, "_") ?? "logo";
  const path = `business-logos/${ownerId}/${Date.now()}-${safeFileName}`;
  const blob = await put(path, file, { access: "public" });

  return blob.url;
}
