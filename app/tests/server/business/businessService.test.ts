import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { prisma, put } = vi.hoisted(() => {
  const prisma = {
    business: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };

  return {
    prisma,
    put: vi.fn(),
  };
});

vi.mock("@vercel/blob", () => ({
  put,
}));

import {
  createBusiness,
  getBusinessForOwner,
  updateBusiness,
  uploadBusinessLogo,
} from "@/server/business/businessService";

const temporaryDirectories: string[] = [];

beforeEach(() => {
  prisma.business.create.mockReset();
  prisma.business.findUnique.mockReset();
  prisma.business.update.mockReset();
  put.mockReset();
});

afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  await Promise.all(temporaryDirectories.splice(0).map((directory) => (
    rm(directory, { force: true, recursive: true })
  )));
});

describe("business service", () => {
  it("creates a business with a generated registration token and normalized instagram", async () => {
    prisma.business.create.mockResolvedValueOnce({
      address: "Street 1",
      contactEmail: "owner@example.com",
      id: "business_1",
      instagram: "cafe.pa",
      logoUrl: null,
      name: "Cafe",
      ownerId: "owner_1",
      phoneCountryCode: "+57",
      phoneNumber: "3001234567",
      primaryColor: "#111111",
      registrationToken: "token_123",
      loyaltyProgram: {
        businessId: "business_1",
        id: "program_1",
        requiredStamps: 8,
        rewardText: "Gratis",
      },
    });

    const result = await createBusiness(prisma as never, "owner_1", {
      address: "Street 1",
      contactEmail: "owner@example.com",
      instagram: "@cafe.pa",
      logoUrl: "https://blob.vercel-storage.com/logo.png",
      name: "Cafe",
      phoneCountryCode: "+57",
      phoneNumber: "3001234567",
      primaryColor: "#111111",
      requiredStamps: 8,
      rewardText: "Gratis",
    });

    expect(prisma.business.create).toHaveBeenCalledOnce();
    expect(prisma.business.create.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        data: expect.objectContaining({
          ownerId: "owner_1",
          instagram: "cafe.pa",
          loyaltyProgram: {
            create: {
              requiredStamps: 8,
              rewardText: "Gratis",
            },
          },
        }),
      }),
    );
    expect(
      (prisma.business.create.mock.calls[0][0] as { data: { registrationToken: string } })
        .data.registrationToken,
    ).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(result.id).toBe("business_1");
  });

  it("normalizes instagram when updating a business", async () => {
    prisma.business.update.mockResolvedValueOnce({
      id: "business_1",
      instagram: "cafe.pa",
    });

    await updateBusiness(prisma as never, "owner_1", {
      address: "Street 1",
      contactEmail: "owner@example.com",
      instagram: "https://instagram.com/cafe.pa",
      name: "Cafe",
      phoneCountryCode: "+57",
      phoneNumber: "3001234567",
      primaryColor: "#111111",
      requiredStamps: 10,
      rewardText: "Un cafe gratis",
    });

    expect(prisma.business.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          instagram: "cafe.pa",
          loyaltyProgram: {
            upsert: {
              create: {
                requiredStamps: 10,
                rewardText: "Un cafe gratis",
              },
              update: {
                requiredStamps: 10,
                rewardText: "Un cafe gratis",
              },
            },
          },
        }),
      }),
    );
  });

  it("creates a business from an already validated instagram handle", async () => {
    prisma.business.create.mockResolvedValueOnce({ id: "business_1" });

    await createBusiness(prisma as never, "owner_1", {
      address: "Street 1",
      contactEmail: "owner@example.com",
      instagram: "cafe.pa",
      name: "Cafe",
      phoneCountryCode: "+57",
      phoneNumber: "3001234567",
      primaryColor: "#111111",
      requiredStamps: 8,
      rewardText: "Gratis",
    });

    expect(prisma.business.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ instagram: "cafe.pa" }),
      }),
    );
  });

  it("loads the business for an owner including the loyalty program", async () => {
    prisma.business.findUnique.mockResolvedValueOnce(null);

    await getBusinessForOwner(prisma as never, "owner_1");

    expect(prisma.business.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { ownerId: "owner_1" },
        include: { loyaltyProgram: true },
      }),
    );
  });

  it("uploads a business logo to public blob storage", async () => {
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "blob-token");
    const file = new File([new Uint8Array([1, 2, 3])], "logo.png", {
      type: "image/png",
    });
    put.mockResolvedValueOnce({ url: "https://blob.vercel-storage.com/logo.png" });

    await expect(uploadBusinessLogo(file, "logo.png")).resolves.toBe(
      "https://blob.vercel-storage.com/logo.png",
    );

    expect(put).toHaveBeenCalledWith(
      expect.stringContaining("logo.png"),
      file,
      expect.objectContaining({ access: "public" }),
    );
  });

  it("stores a business logo locally outside production without blob credentials", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
    const root = await mkdtemp(path.join(tmpdir(), "loyalty-logo-"));
    temporaryDirectories.push(root);
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const file = new File(["logo-bytes"], "logo.png", { type: "image/png" });

    const result = await uploadBusinessLogo(file, "owner_1");

    expect(result).toMatch(/^\/local-uploads\/business-logos\/owner_1\/\d+-logo\.png$/);
    expect(put).not.toHaveBeenCalled();
    expect(await readFile(path.join(root, "public", result), "utf8")).toBe("logo-bytes");
  });

  it("keeps blob storage mandatory in production without blob credentials", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
    const file = new File(["logo-bytes"], "logo.png", { type: "image/png" });
    put.mockResolvedValueOnce({ url: "https://blob.vercel-storage.com/logo.png" });

    await expect(uploadBusinessLogo(file, "owner_1")).resolves.toBe(
      "https://blob.vercel-storage.com/logo.png",
    );

    expect(put).toHaveBeenCalledOnce();
  });
});
