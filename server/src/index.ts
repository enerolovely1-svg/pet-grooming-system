import cors from "cors";
import express from "express";
import { errorHandler, HttpError } from "./errors";
import { ownersRouter } from "./routes/owners";
import { petsRouter } from "./routes/pets";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "Pet Grooming API is running" });
});

app.use("/api/owners", ownersRouter);
app.use("/api/pets", petsRouter);


app.use((_req, _res, next) => next(new HttpError(404, "Route not found")));
app.use(errorHandler); // must always be last

app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});
