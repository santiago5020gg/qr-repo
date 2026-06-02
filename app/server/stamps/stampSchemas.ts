import { z } from "zod";

export const stampMutationSchema = z.object({
  action: z.enum(["ADD", "REMOVE"]),
});
