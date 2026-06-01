import { Buffer } from "node:buffer";

import type { NextApiRequest, NextApiResponse } from "next";

import {
  readOwnerSessionToken,
  requireOwnerSession,
} from "@/server/auth/ownerSession";
import { getPrisma } from "@/server/db";
import { uploadBusinessLogo } from "@/server/business/businessService";

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

type LogoResponse = { message?: string; url?: string };

class PayloadTooLargeError extends Error {
  constructor() {
    super("El logo no puede superar 2 MB");
  }
}

async function readBufferedBody(request: NextApiRequest) {
  const contentLength = request.headers["content-length"];

  if (
    typeof contentLength === "string" &&
    Number.isFinite(Number(contentLength)) &&
    Number(contentLength) > MAX_UPLOAD_BYTES
  ) {
    throw new PayloadTooLargeError();
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of request as AsyncIterable<
    Buffer | string | Uint8Array
  >) {
    const buffer =
      typeof chunk === "string"
        ? Buffer.from(chunk)
        : Buffer.from(chunk);

    totalBytes += buffer.length;

    if (totalBytes > MAX_UPLOAD_BYTES) {
      throw new PayloadTooLargeError();
    }

    chunks.push(buffer);
  }

  return Buffer.concat(chunks);
}

async function readLogoFile(request: NextApiRequest) {
  const body = await readBufferedBody(request);
  const headers = new Headers();

  for (const [key, value] of Object.entries(request.headers)) {
    if (typeof value === "string") {
      headers.set(key, value);
    }
  }

  const requestInit: RequestInit & { duplex: "half" } = {
    body: new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(body));
        controller.close();
      },
    }),
    headers,
    duplex: "half",
    method: request.method ?? "POST",
  };
  const webRequest = new Request("http://localhost/api/business/logo", requestInit);
  const formData = await webRequest.formData();
  const file = formData.get("file");

  const isFileLike =
    typeof file === "object" &&
    file !== null &&
    "arrayBuffer" in file &&
    "type" in file &&
    "name" in file &&
    typeof (file as { type?: unknown }).type === "string" &&
    typeof (file as { name?: unknown }).name === "string";

  if (!isFileLike || !(file as { type: string }).type.startsWith("image/")) {
    throw new Error("El logo debe ser una imagen válida");
  }

  return file;
}

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse<LogoResponse>,
) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ message: "Method not allowed" });
  }

  const prisma = getPrisma();
  const session = await requireOwnerSession(
    prisma,
    readOwnerSessionToken(request),
  );

  if (!session) {
    return response.status(401).json({ message: "Not authenticated" });
  }

  try {
    const file = await readLogoFile(request);
    const url = await uploadBusinessLogo(file, session.owner.id);

    return response.status(200).json({ url });
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return response.status(413).json({ message: error.message });
    }

    return response.status(400).json({
      message:
        error instanceof Error ? error.message : "Unable to upload logo",
    });
  }
}
