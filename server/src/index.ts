import express from "express";

const app = express();
const port = 4000;

app.get("/", (_req, res) => {
  res.json({ message: "Pet Grooming API is running" });
});

app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});