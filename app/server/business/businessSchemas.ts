import { z } from "zod";

import { normalizeInstagram } from "@/server/business/instagram";

const instagramSchema = z
  .string()
  .trim()
  .min(1, "Instagram no válido")
  .transform((value, ctx) => {
    try {
      return normalizeInstagram(value);
    } catch (error) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          error instanceof Error ? error.message : "Instagram no válido",
      });
      return z.NEVER;
    }
  });

const businessBaseSchema = z.object({
  address: z.string().trim().min(1),
  contactEmail: z.string().trim().email().transform((value) => value.toLowerCase()),
  instagram: instagramSchema,
  logoUrl: z.string().trim().url().nullable().optional(),
  name: z.string().trim().min(1),
  phoneCountryCode: z.string().trim().min(1),
  phoneNumber: z.string().trim().min(1),
  primaryColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/),
  requiredStamps: z.coerce.number().int().min(2).max(20),
  rewardText: z.string().trim().min(1),
});

export const businessCreateSchema = businessBaseSchema;
export const businessUpdateSchema = businessBaseSchema;
export { normalizeInstagram };

export type BusinessCreateInput = z.infer<typeof businessCreateSchema>;
export type BusinessUpdateInput = z.infer<typeof businessUpdateSchema>;
