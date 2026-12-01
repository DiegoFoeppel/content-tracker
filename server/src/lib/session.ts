import type { CookieOptions, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../env.js";

export const SESSION_COOKIE = "studyhub_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const cookieOptions: CookieOptions = {
  httpOnly: true, // o JavaScript da página não consegue ler o token
  sameSite: "lax",
  secure: env.NODE_ENV === "production",
  path: "/",
};

const payloadSchema = z.object({ sub: z.string().regex(/^\d+$/) });

export function startSession(res: Response, userId: number) {
  const token = jwt.sign({}, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: String(userId),
    expiresIn: MAX_AGE_SECONDS,
  });
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: MAX_AGE_SECONDS * 1000 });
}

export function endSession(res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieOptions);
}

/** Retorna o id do usuário, ou `null` se o token for inválido ou estiver expirado. */
export function readSessionToken(token: string): number | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
    const parsed = payloadSchema.safeParse(payload);
    return parsed.success ? Number(parsed.data.sub) : null;
  } catch {
    return null;
  }
}
