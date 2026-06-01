import type { NextApiRequest, NextApiResponse } from "next";

import {
  readOwnerSessionToken,
  requireOwnerSession,
} from "@/server/auth/ownerSession";
import { getPrisma } from "@/server/db";
import {
  businessCreateSchema,
  businessUpdateSchema,
} from "@/server/business/businessSchemas";
import {
  createBusiness,
  getBusinessForOwner,
  updateBusiness,
} from "@/server/business/businessService";

type BusinessResponse =
  | { business: unknown }
  | { message: string };

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse<BusinessResponse>,
) {
  const prisma = getPrisma();
  const session = await requireOwnerSession(
    prisma,
    readOwnerSessionToken(request),
  );

  if (!session) {
    return response.status(401).json({ message: "Not authenticated" });
  }

  if (request.method === "GET") {
    const business = await getBusinessForOwner(prisma, session.owner.id);
    return response.status(200).json({ business });
  }

  if (request.method === "POST") {
    const parsedBody = businessCreateSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({ message: "Invalid request body" });
    }

    const business = await createBusiness(
      prisma,
      session.owner.id,
      parsedBody.data,
    );

    return response.status(201).json({ business });
  }

  if (request.method === "PUT") {
    const parsedBody = businessUpdateSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return response.status(400).json({ message: "Invalid request body" });
    }

    const business = await updateBusiness(
      prisma,
      session.owner.id,
      parsedBody.data,
    );

    return response.status(200).json({ business });
  }

  response.setHeader("Allow", "GET, POST, PUT");
  return response.status(405).json({ message: "Method not allowed" });
}
