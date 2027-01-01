import { z } from "zod";

export const idSchema = z.coerce.number().int().positive();

export const ownerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  phone: z.string().regex(/^09\d{9}$/, "Phone must look like 09171234567"),
});

export type OwnerInput = z.infer<typeof ownerSchema>;
export const petSchema = z.object({
  owner_id: z.number().int().positive(),
  name: z.string().trim().min(1, "Pet name is required").max(50),
  species: z.string().trim().min(1, "Species is required").max(30),
  breed: z.string().trim().min(1, "Breed is required").max(50),
});

export type PetInput = z.infer<typeof petSchema>;