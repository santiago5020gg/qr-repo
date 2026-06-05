import type { NextApiRequest, NextApiResponse } from "next";

import { readOwnerSessionToken, requireOwnerSession } from "@/server/auth/ownerSession";
import { listCustomers } from "@/server/customers/customerQueryService";
import { getPrisma } from "@/server/db";

export default async function handler(request: NextApiRequest, response: NextApiResponse) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ message: "Method not allowed" });
  }
  const prisma = getPrisma();
  const session = await requireOwnerSession(prisma, readOwnerSessionToken(request));
  if (!session) return response.status(401).json({ message: "Not authenticated" });
  const business = await prisma.business.findUnique({
    where: { ownerId: session.owner.id },
    select: { id: true },
  });
  if (!business) return response.status(404).json({ message: "Business not configured" });

  const pageValue = typeof request.query.page === "string" ? Number(request.query.page) : 1;
  const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  return response.status(200).json(await listCustomers(prisma, {
    birthDay: typeof request.query.birthDay === "string" ? request.query.birthDay : "all",
    birthMonth: typeof request.query.birthMonth === "string" ? request.query.birthMonth : "all",
    businessId: business.id,
    month: typeof request.query.month === "string" ? request.query.month : "all",
    page,
    query: typeof request.query.query === "string" ? request.query.query : "",
  }));
}
