import type { NextApiRequest, NextApiResponse } from "next";

import { getPublicBusiness } from "@/server/customer/customerService";
import { getPrisma } from "@/server/db";

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ message: "Method not allowed" });
  }

  const token = String(request.query.token ?? "");
  const business = await getPublicBusiness(getPrisma(), token);

  if (!business) {
    return response.status(404).json({ message: "Negocio no encontrado" });
  }

  return response.status(200).json({ business });
}
