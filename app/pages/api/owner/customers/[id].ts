import type { NextApiRequest, NextApiResponse } from "next";

import { readOwnerSessionToken, requireOwnerSession } from "@/server/auth/ownerSession";
import { getCustomerDetail } from "@/server/customers/customerQueryService";
import { customerDetailQuerySchema } from "@/server/customers/customerSchemas";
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
  const id = typeof request.query.id === "string" ? request.query.id : undefined;
  if (!business || !id) return response.status(404).json({ message: "Customer not found" });
  const parsedQuery = customerDetailQuerySchema.safeParse(request.query);
  if (!parsedQuery.success) return response.status(400).json({ message: "Invalid activity page" });
  const customer = await getCustomerDetail(prisma, business.id, id, parsedQuery.data.activityPage);
  return customer
    ? response.status(200).json({ customer })
    : response.status(404).json({ message: "Customer not found" });
}
