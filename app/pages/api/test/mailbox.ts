import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";

import {
  isTestMailboxEnabled,
  readLatestOtp,
} from "@/server/email/emailService";

const querySchema = z.object({
  email: z.string().trim().email(),
});

export default function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ message: "Method not allowed" });
  }
  if (!isTestMailboxEnabled()) {
    return response.status(404).json({ message: "Not found" });
  }
  const parsedQuery = querySchema.safeParse(request.query);
  if (!parsedQuery.success) {
    return response.status(400).json({ message: "Invalid email" });
  }
  const code = readLatestOtp(parsedQuery.data.email);
  if (!code) {
    return response.status(404).json({ message: "OTP not found" });
  }
  return response.status(200).json({ code });
}
