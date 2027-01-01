import express from "express";
import { db } from "./db";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.get("/", (_req, res) => {
  res.json({ message: "Pet Grooming API is running" });
});

app.get("/api/owners", async (_req, res) => {
  const [owners] = await db.query("SELECT * FROM owners");
  res.json(owners);
});

app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});