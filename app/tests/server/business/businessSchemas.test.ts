import { describe, expect, it } from "vitest";

import {
  businessCreateSchema,
  businessUpdateSchema,
  normalizeInstagram,
} from "@/server/business/businessSchemas";

describe("normalizeInstagram", () => {
  it("rejects malformed instagram handles with the exact message", () => {
    expect(() => normalizeInstagram("bad-handle")).toThrowError(
      "Instagram no válido",
    );
  });
});

describe("business schemas", () => {
  it("normalizes instagram during create validation", () => {
    const parsed = businessCreateSchema.parse({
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
    });

    expect(parsed.instagram).toBe("cafe.pa");
  });

  it("normalizes instagram during update validation", () => {
    const parsed = businessUpdateSchema.parse({
      address: "Street 1",
      contactEmail: "owner@example.com",
      instagram: "https://instagram.com/cafe.pa",
      name: "Cafe",
      phoneCountryCode: "+57",
      phoneNumber: "3001234567",
      primaryColor: "#111111",
      requiredStamps: 8,
      rewardText: "Gratis",
    });

    expect(parsed.instagram).toBe("cafe.pa");
  });

  it("accepts local development logo urls", () => {
    const parsed = businessCreateSchema.parse({
      address: "Street 1",
      contactEmail: "owner@example.com",
      instagram: "@cafe.pa",
      logoUrl: "/local-uploads/business-logos/owner_1/logo.png",
      name: "Cafe",
      phoneCountryCode: "+57",
      phoneNumber: "3001234567",
      primaryColor: "#111111",
      requiredStamps: 8,
      rewardText: "Gratis",
    });

    expect(parsed.logoUrl).toBe("/local-uploads/business-logos/owner_1/logo.png");
  });

});
