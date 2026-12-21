import type { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
export class AppError extends Error { constructor(public statusCode: number, message: string) { super(message); } }
export function notFound(_req: Request, _res: Response, next: NextFunction) { next(new AppError(404, "Endpoint not found.")); }
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof AppError) { res.status(error.statusCode).json({ error: error.message }); return; }
  // express.json() raises SyntaxError for malformed request bodies.
  if (error instanceof SyntaxError && "status" in error && error.status === 400) {
    res.status(400).json({ error: "Request body contains invalid JSON." }); return;
  }
  if (typeof error === "object" && error !== null && "type" in error && error.type === "entity.too.large") {
    res.status(413).json({ error: "Image file is too large. Choose an image smaller than 5 MB." }); return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") { res.status(404).json({ error: "Requested record was not found." }); return; }
    if (error.code === "P2002") { res.status(409).json({ error: "A record with these details already exists." }); return; }
    if (error.code === "P2003" || error.code === "P2014") { res.status(409).json({ error: "This record is still referenced and cannot be changed or deleted." }); return; }
  }
  console.error(error);
  res.status(500).json({ error: "Internal server error." });
}
