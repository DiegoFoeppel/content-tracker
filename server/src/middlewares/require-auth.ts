import type { Request, RequestHandler } from "express";
import { z } from "zod";
import { HttpError } from "../lib/errors.js";
import { readSessionToken, SESSION_COOKIE } from "../lib/session.js";

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

const cookiesSchema = z.object({ [SESSION_COOKIE]: z.string() });

export const requireAuth: RequestHandler = (req, _res, next) => {
  const cookies = cookiesSchema.safeParse(req.cookies);
  const userId = cookies.success ? readSessionToken(cookies.data[SESSION_COOKIE]) : null;
  if (userId === null) throw new HttpError(401, "Faça login para continuar");

  req.userId = userId;
  next();
};

/** Use nos controllers de rotas protegidas por `requireAuth`. */
export function getUserId(req: Request): number {
  if (req.userId === undefined) throw new HttpError(401, "Faça login para continuar");
  return req.userId;
}
