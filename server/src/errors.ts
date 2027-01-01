import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import type { ErrorResponse } from "./types";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response<ErrorResponse>,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    const errors: Record<string, string> = {};
    for (const issue of err.issues) {
      errors[issue.path.join(".") || "request"] = issue.message;
    }
    res.status(400).json({ message: "Validation failed", errors });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ message: "Request body is not valid JSON" });
    return;
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
}