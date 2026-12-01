import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { z } from "zod";
import { HttpError } from "../lib/errors.js";
import { endSession, startSession } from "../lib/session.js";
import { getUserId } from "../middlewares/require-auth.js";
import * as authService from "../services/auth.service.js";

const email = z.string().trim().toLowerCase().pipe(z.email("E-mail inválido"));

const registerSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(100),
  email,
  password: z
    .string()
    .min(8, "A senha precisa ter pelo menos 8 caracteres")
    // O bcrypt ignora tudo depois de 72 bytes
    .refine((value) => !bcrypt.truncates(value), "A senha é longa demais"),
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, "Informe a senha"),
});

export async function register(req: Request, res: Response) {
  const user = await authService.register(registerSchema.parse(req.body));
  startSession(res, user.id);
  res.status(201).json({ user });
}

export async function login(req: Request, res: Response) {
  const user = await authService.login(loginSchema.parse(req.body));
  startSession(res, user.id);
  res.json({ user });
}

export function logout(_req: Request, res: Response) {
  endSession(res);
  res.status(204).end();
}

export async function me(req: Request, res: Response) {
  const user = await authService.findUser(getUserId(req));
  if (!user) {
    endSession(res);
    throw new HttpError(401, "Faça login para continuar");
  }
  res.json({ user });
}
