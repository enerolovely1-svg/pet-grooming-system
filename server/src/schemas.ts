import { z } from "zod";

export const idSchema = z.coerce.number().int().positive();

export const ownerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  phone: z.string().regex(/^09\d{9}$/, "Phone must look like 09171234567"),
});

export type OwnerInput = z.infer<typeof ownerSchema>;