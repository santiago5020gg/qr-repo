import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client";
import { hashPassword } from "../server/auth/password";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  await prisma.rateLimitBucket.deleteMany();
  await prisma.otpChallenge.deleteMany({
    where: { email: { endsWith: ".e2e@example.com" } },
  });
  const passwordHash = await hashPassword("Owner123!");
  const owner = await prisma.owner.upsert({
    where: { email: "owner.e2e@example.com" },
    create: {
      email: "owner.e2e@example.com",
      locale: "es",
      passwordHash,
    },
    update: {
      locale: "es",
      passwordHash,
    },
  });
  const business = await prisma.business.upsert({
    where: { ownerId: owner.id },
    create: {
      address: "Calle E2E 123",
      contactEmail: "owner.e2e@example.com",
      instagram: "loyalty.e2e",
      locale: "es",
      name: "Cafeteria E2E",
      ownerId: owner.id,
      phoneCountryCode: "+507",
      phoneNumber: "60000000",
      primaryColor: "#7C3AED",
      registrationToken: "business-e2e-token",
    },
    update: {
      address: "Calle E2E 123",
      contactEmail: "owner.e2e@example.com",
      instagram: "loyalty.e2e",
      locale: "es",
      name: "Cafeteria E2E",
      phoneCountryCode: "+507",
      phoneNumber: "60000000",
      primaryColor: "#7C3AED",
      registrationToken: "business-e2e-token",
    },
  });
  await prisma.loyaltyProgram.upsert({
    where: { businessId: business.id },
    create: {
      businessId: business.id,
      requiredStamps: 3,
      rewardText: "Cafe gratis",
    },
    update: {
      requiredStamps: 3,
      rewardText: "Cafe gratis",
    },
  });
  const customer = await prisma.customer.upsert({
    where: { email: "customer.e2e@example.com" },
    create: {
      birthDate: new Date("1990-05-20T00:00:00.000Z"),
      consentedAt: new Date("2026-06-01T00:00:00.000Z"),
      email: "customer.e2e@example.com",
      fullName: "Cliente E2E",
      locale: "es",
      phoneCountryCode: "+507",
      phoneNumber: "61111111",
    },
    update: {
      birthDate: new Date("1990-05-20T00:00:00.000Z"),
      consentedAt: new Date("2026-06-01T00:00:00.000Z"),
      fullName: "Cliente E2E",
      locale: "es",
      phoneCountryCode: "+507",
      phoneNumber: "61111111",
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
      qrToken: "membership-e2e-token",
    },
    update: {
      qrToken: "membership-e2e-token",
    },
  });

  await prisma.ownerSession.deleteMany({ where: { ownerId: owner.id } });
  await prisma.customerSession.deleteMany({ where: { customerId: customer.id } });
  await prisma.notification.deleteMany({ where: { customerId: customer.id } });
  await prisma.stampCycle.deleteMany({ where: { membershipId: membership.id } });
  await prisma.stampCycle.create({
    data: {
      membershipId: membership.id,
      sequence: 1,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
