import { Router } from "express";
import type { ResultSetHeader } from "mysql2";
import { db } from "../db";
import { HttpError } from "../errors";
import { idSchema, petSchema, type PetInput } from "../schemas";
import type { Owner, Pet } from "../types";

export const petsRouter = Router();

async function findPet(id: number): Promise<Pet> {
  const [rows] = await db.query<Pet[]>("SELECT * FROM pets WHERE pet_id = ?", [id]);
  const pet = rows[0];
  if (!pet) throw new HttpError(404, "Pet not found");
  return pet;
}

// A pet must belong to a real owner
async function checkOwnerExists(ownerId: number): Promise<void> {
  const [rows] = await db.query<Owner[]>(
    "SELECT * FROM owners WHERE owner_id = ?",
    [ownerId]
  );
  if (rows.length === 0) throw new HttpError(404, "Owner not found");
}

// READ all pets
petsRouter.get("/", async (_req, res) => {
  const [rows] = await db.query<Pet[]>("SELECT * FROM pets ORDER BY name");
  res.json(rows);
});

// READ one pet
petsRouter.get("/:id", async (req, res) => {
  res.json(await findPet(idSchema.parse(req.params.id)));
});

// CREATE a pet
petsRouter.post("/", async (req, res) => {
  const input: PetInput = petSchema.parse(req.body);
  await checkOwnerExists(input.owner_id);
  const [result] = await db.query<ResultSetHeader>(
    "INSERT INTO pets (owner_id, name, species, breed) VALUES (?, ?, ?, ?)",
    [input.owner_id, input.name, input.species, input.breed]
  );
  res.status(201).json(await findPet(result.insertId));
});

// UPDATE a pet
petsRouter.put("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const input: PetInput = petSchema.parse(req.body);
  await findPet(id);
  await checkOwnerExists(input.owner_id);
  await db.query(
    "UPDATE pets SET owner_id = ?, name = ?, species = ?, breed = ? WHERE pet_id = ?",
    [input.owner_id, input.name, input.species, input.breed, id]
  );
  res.json(await findPet(id));
});

// DELETE a pet
petsRouter.delete("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  await findPet(id);
  await db.query("DELETE FROM pets WHERE pet_id = ?", [id]);
  res.status(204).send();
});