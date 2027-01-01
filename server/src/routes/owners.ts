import { Router } from "express";
import type { ResultSetHeader } from "mysql2";
import { db } from "../db";
import { HttpError } from "../errors";
import { idSchema, ownerSchema, type OwnerInput } from "../schemas";
import type { Owner, Pet } from "../types";

export const ownersRouter = Router();

// Finds one owner, or sends a 404 error
async function findOwner(id: number): Promise<Owner> {
  const [rows] = await db.query<Owner[]>(
    "SELECT * FROM owners WHERE owner_id = ?",
    [id]
  );
  const owner = rows[0];
  if (!owner) throw new HttpError(404, "Owner not found");
  return owner;
}

// READ all owners, with search
ownersRouter.get("/", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search : "";
  const [rows] = await db.query<Owner[]>(
    "SELECT * FROM owners WHERE name LIKE ? ORDER BY name",
    [`%${search}%`]
  );
  res.json(rows);
});

// READ one owner and their pets
ownersRouter.get("/:id", async (req, res) => {
  const owner = await findOwner(idSchema.parse(req.params.id));
  const [pets] = await db.query<Pet[]>(
    "SELECT * FROM pets WHERE owner_id = ? ORDER BY name",
    [owner.owner_id]
  );
  res.json({ ...owner, pets });
});

// CREATE an owner
ownersRouter.post("/", async (req, res) => {
  const input: OwnerInput = ownerSchema.parse(req.body);
  const [result] = await db.query<ResultSetHeader>(
    "INSERT INTO owners (name, phone) VALUES (?, ?)",
    [input.name, input.phone]
  );
  res.status(201).json(await findOwner(result.insertId));
});

// UPDATE an owner
ownersRouter.put("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const input: OwnerInput = ownerSchema.parse(req.body);
  await findOwner(id);
  await db.query("UPDATE owners SET name = ?, phone = ? WHERE owner_id = ?", [
    input.name,
    input.phone,
    id,
  ]);
  res.json(await findOwner(id));
});

// DELETE an owner
ownersRouter.delete("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  await findOwner(id);
  await db.query("DELETE FROM owners WHERE owner_id = ?", [id]);
  res.status(204).send();
});