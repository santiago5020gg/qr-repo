import { Buffer } from "node:buffer";
import { Readable } from "node:stream";

import type { NextApiRequest, NextApiResponse } from "next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getPrisma, readOwnerSessionToken, requireOwnerSession, businessService } = vi.hoisted(() => ({
  getPrisma: vi.fn(() => ({ business: {} })),
  readOwnerSessionToken: vi.fn(() => "opaque-token"),
  requireOwnerSession: vi.fn(),
  businessService: {
    createBusiness: vi.fn(),
    getBusinessForOwner: vi.fn(),
    updateBusiness: vi.fn(),
    uploadBusinessLogo: vi.fn(),
  },
}));

vi.mock("@/server/db", () => ({
  getPrisma,
}));

vi.mock("@/server/auth/ownerSession", () => ({
  readOwnerSessionToken,
  requireOwnerSession,
}));

vi.mock("@/server/business/businessService", () => businessService);

import businessHandler from "@/pages/api/business/index";
import logoHandler from "@/pages/api/business/logo";

const MAX_BYTES = 2 * 1024 * 1024;

type ApiResponse = NextApiResponse<{ message?: string; url?: string } | unknown>;

function createResponse() {
  const response = {
    setHeader: vi.fn(),
    status: vi.fn(),
    json: vi.fn(),
    end: vi.fn(),
  };

  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  response.end.mockReturnValue(response);

  return response as unknown as ApiResponse;
}

function createRequest(
  method: string,
  body?: Record<string, unknown>,
  headers?: Record<string, string>,
) {
  return {
    body,
    headers: headers ?? {},
    method,
  } as NextApiRequest;
}

function createMultipartRequest({
  contentLength,
  body,
  contentType,
}: {
  body: Buffer;
  contentLength: number;
  contentType: string;
}) {
  const stream = Readable.from([body]);

  return Object.assign(stream, {
    headers: {
      "content-length": String(contentLength),
      "content-type": contentType,
    },
    method: "POST",
  }) as unknown as NextApiRequest;
}

function encodeMultipart(fields: Array<{ contentType: string; filename: string; name: string; value: Buffer }>) {
  const boundary = "----codex-boundary";
  const chunks: Buffer[] = [];

  for (const field of fields) {
    chunks.push(Buffer.from(`--${boundary}\r\n`));
    chunks.push(
      Buffer.from(
        `Content-Disposition: form-data; name="${field.name}"; filename="${field.filename}"\r\n`,
      ),
    );
    chunks.push(Buffer.from(`Content-Type: ${field.contentType}\r\n\r\n`));
    chunks.push(field.value);
    chunks.push(Buffer.from("\r\n"));
  }

  chunks.push(Buffer.from(`--${boundary}--\r\n`));

  return {
    body: Buffer.concat(chunks),
    boundary,
  };
}

beforeEach(() => {
  getPrisma.mockClear();
  requireOwnerSession.mockReset();
  businessService.createBusiness.mockReset();
  businessService.getBusinessForOwner.mockReset();
  businessService.updateBusiness.mockReset();
  businessService.uploadBusinessLogo.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("business api", () => {
  it("returns the current business for the owner", async () => {
    requireOwnerSession.mockResolvedValueOnce({
      owner: { id: "owner_1" },
    });
    businessService.getBusinessForOwner.mockResolvedValueOnce({
      id: "business_1",
      name: "Cafe",
    });

    const response = createResponse();

    await businessHandler(
      createRequest("GET", undefined, { cookie: "owner_session=opaque-token" }),
      response,
    );

    expect(businessService.getBusinessForOwner).toHaveBeenCalledWith(
      expect.anything(),
      "owner_1",
    );
    expect(response.status).toHaveBeenCalledWith(200);
  });

  it("creates a business on POST", async () => {
    requireOwnerSession.mockResolvedValueOnce({
      owner: { id: "owner_1" },
    });
    businessService.createBusiness.mockResolvedValueOnce({
      id: "business_1",
    });

    const response = createResponse();

    await businessHandler(
      createRequest("POST", {
        address: "Street 1",
        contactEmail: "owner@example.com",
        instagram: "@cafe.pa",
        logoUrl: null,
        name: "Cafe",
        phoneCountryCode: "+57",
        phoneNumber: "3001234567",
        primaryColor: "#111111",
        requiredStamps: 8,
        rewardText: "Gratis",
      }),
      response,
    );

    expect(businessService.createBusiness).toHaveBeenCalledWith(
      expect.anything(),
      "owner_1",
      expect.objectContaining({
        instagram: "cafe.pa",
      }),
    );
    expect(response.status).toHaveBeenCalledWith(201);
  });

  it("updates a business on PUT", async () => {
    requireOwnerSession.mockResolvedValueOnce({
      owner: { id: "owner_1" },
    });
    businessService.updateBusiness.mockResolvedValueOnce({
      id: "business_1",
    });

    const response = createResponse();

    await businessHandler(
      createRequest("PUT", {
        address: "Street 1",
        contactEmail: "owner@example.com",
        instagram: "https://instagram.com/cafe.pa",
        name: "Cafe",
        phoneCountryCode: "+57",
        phoneNumber: "3001234567",
        primaryColor: "#111111",
        requiredStamps: 10,
        rewardText: "Un cafe gratis",
      }),
      response,
    );

    expect(businessService.updateBusiness).toHaveBeenCalledWith(
      expect.anything(),
      "owner_1",
      expect.objectContaining({
        instagram: "cafe.pa",
      }),
    );
    expect(response.status).toHaveBeenCalledWith(200);
  });

  it("rejects logo uploads over 2 MB before reading the body", async () => {
    requireOwnerSession.mockResolvedValueOnce({
      owner: { id: "owner_1" },
    });

    const response = createResponse();

    await logoHandler(
      createMultipartRequest({
        body: Buffer.alloc(0),
        contentLength: MAX_BYTES + 1,
        contentType: "multipart/form-data; boundary=----codex-boundary",
      }),
      response,
    );

    expect(businessService.uploadBusinessLogo).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(413);
    expect(response.json).toHaveBeenCalledWith({
      message: "El logo no puede superar 2 MB",
    });
  });

  it("rejects logo uploads when the streamed body exceeds 2 MB", async () => {
    requireOwnerSession.mockResolvedValueOnce({
      owner: { id: "owner_1" },
    });

    const { body, boundary } = encodeMultipart([
      {
        contentType: "image/png",
        filename: "logo.png",
        name: "file",
        value: Buffer.alloc(MAX_BYTES + 1, 1),
      },
    ]);

    const response = createResponse();

    await logoHandler(
      createMultipartRequest({
        body,
        contentLength: body.length,
        contentType: `multipart/form-data; boundary=${boundary}`,
      }),
      response,
    );

    expect(businessService.uploadBusinessLogo).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(413);
  });

  it("uploads a logo and returns the url", async () => {
    requireOwnerSession.mockResolvedValueOnce({
      owner: { id: "owner_1" },
    });
    businessService.uploadBusinessLogo.mockResolvedValueOnce(
      "https://blob.vercel-storage.com/logo.png",
    );

    const formData = new FormData();
    formData.set(
      "file",
      new File([new Uint8Array([1, 2, 3])], "logo.png", {
        type: "image/png",
      }),
    );
    vi.spyOn(Request.prototype, "formData").mockResolvedValueOnce(formData);

    const { body, boundary } = encodeMultipart([
      {
        contentType: "image/png",
        filename: "logo.png",
        name: "file",
        value: Buffer.from("logo-bytes"),
      },
    ]);

    const response = createResponse();

    await logoHandler(
      createMultipartRequest({
        body,
        contentLength: body.length,
        contentType: `multipart/form-data; boundary=${boundary}`,
      }),
      response,
    );

    expect(businessService.uploadBusinessLogo).toHaveBeenCalledOnce();
    expect(response.json).toHaveBeenCalledWith({
      url: "https://blob.vercel-storage.com/logo.png",
    });
  });
});
