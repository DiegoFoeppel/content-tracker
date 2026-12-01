import type { Request, Response } from "express";
import { z } from "zod";
import { TYPE_ICONS } from "../lib/type-icons.js";
import { idParamsSchema, requiredText } from "../lib/validation.js";
import { getUserId } from "../middlewares/require-auth.js";
import * as typesService from "../services/types.service.js";

const createTypeSchema = z.object({
  name: requiredText(40),
  icon: z.enum(TYPE_ICONS),
  defaultUnit: requiredText(20),
});

const updateTypeSchema = createTypeSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Nada para atualizar");

export async function list(req: Request, res: Response) {
  res.json({ types: await typesService.listTypes(getUserId(req)) });
}

export async function create(req: Request, res: Response) {
  const input = createTypeSchema.parse(req.body);
  res.status(201).json({ type: await typesService.createType(getUserId(req), input) });
}

export async function update(req: Request, res: Response) {
  const { id } = idParamsSchema.parse(req.params);
  const input = updateTypeSchema.parse(req.body);
  res.json({ type: await typesService.updateType(getUserId(req), id, input) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamsSchema.parse(req.params);
  await typesService.deleteType(getUserId(req), id);
  res.status(204).end();
}
