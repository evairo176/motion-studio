import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Bungkus handler async supaya error-nya sampai ke middleware, tidak menggantung. */
export function asinkron(fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

export function penanganError(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: "validasi gagal", detail: err.flatten() });
  }
  const nama = (err as Error)?.constructor?.name;
  const pesan = (err as Error)?.message ?? "kesalahan tidak dikenal";

  if (nama === "KonflikError") return res.status(409).json({ error: pesan });
  if (nama === "TidakAdaError") return res.status(404).json({ error: pesan });
  if (err instanceof HttpError) return res.status(err.status).json({ error: pesan });

  console.error("[unhandled]", err);
  return res.status(500).json({ error: "kesalahan server", detail: pesan });
}
