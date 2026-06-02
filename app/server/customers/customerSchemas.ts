import { z } from "zod";

export const customerDetailQuerySchema = z.object({
  activityPage: z.coerce.number().int().positive().default(1),
});
