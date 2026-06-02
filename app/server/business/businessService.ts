import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { put } from "@vercel/blob";
import type { PrismaClient } from "@/generated/prisma/client";

import {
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
  const registrationToken = randomBytes(32).toString("base64url");

  return prisma.business.create({
    data: {
      address: input.address,
      contactEmail: input.contactEmail,
      instagram: normalizeInstagramForStorage(input.instagram),
      logoUrl: normalizeLogoUrl(input.logoUrl),
      name: input.name,
      ownerId,
      phoneCountryCode: input.phoneCountryCode,
      phoneNumber: input.phoneNumber,
      primaryColor: input.primaryColor,
      registrationToken,
      loyaltyProgram: {
        create: {
          requiredStamps: input.requiredStamps,
          rewardText: input.rewardText,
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
  return prisma.business.update({
    where: {
      ownerId,
    },
    data: {
      address: input.address,
      contactEmail: input.contactEmail,
      instagram: normalizeInstagramForStorage(input.instagram),
      logoUrl: normalizeLogoUrl(input.logoUrl),
      name: input.name,
      phoneCountryCode: input.phoneCountryCode,
      phoneNumber: input.phoneNumber,
      primaryColor: input.primaryColor,
      loyaltyProgram: {
        upsert: {
          create: {
            requiredStamps: input.requiredStamps,
            rewardText: input.rewardText,
          },
          update: {
            requiredStamps: input.requiredStamps,
            rewardText: input.rewardText,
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
  const blobPath = `business-logos/${ownerId}/${Date.now()}-${safeFileName}`;

  if (process.env.NODE_ENV !== "production" && !process.env.BLOB_READ_WRITE_TOKEN) {
    const relativePath = path.posix.join("local-uploads", blobPath);
    const outputPath = path.join(process.cwd(), "public", ...relativePath.split("/"));
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, Buffer.from(await file.arrayBuffer()));
    return `/${relativePath}`;
  }

  const blob = await put(blobPath, file, { access: "public" });

  return blob.url;
}
