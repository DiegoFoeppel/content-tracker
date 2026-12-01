import type { Request, Response } from "express";
import { z } from "zod";
import { contentStatusEnum } from "../db/schema.js";
import { idParamsSchema, idSchema, optionalText, requiredText } from "../lib/validation.js";
import { getUserId } from "../middlewares/require-auth.js";
import * as itemsService from "../services/items.service.js";

const status = z.enum(contentStatusEnum.enumValues);

const amount = z
  .number()
  .min(0, "Não pode ser negativo")
  .max(1_000_000, "Valor alto demais")
  .multipleOf(0.01, "Use no máximo 2 casas decimais");

// Só http(s): um link `javascript:` executaria script ao ser clicado
const link = z
  .union([
    z.literal("").transform(() => null),
    z.url({ protocol: /^https?$/, error: "Use um link http ou https" }).max(2000),
  ])
  .nullable()
  .optional();

// Sem `.default()`: no PATCH, campo ausente não pode sobrescrever o valor salvo
const createItemSchema = z.object({
  title: requiredText(200),
  typeId: idSchema,
  category: requiredText(60),
  unit: requiredText(20),
  status: status.optional(),
  platform: optionalText(60),
  originalUrl: link,
  description: optionalText(500),
  notes: optionalText(100_000),
  progressCurrent: amount.optional(),
  progressTotal: amount.positive("O total precisa ser maior que zero").nullable().optional(),
});

const updateItemSchema = createItemSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Nada para atualizar");

// `all` ou vazio significa "sem filtro"
const emptyAsUndefined = (value: unknown) => (value === "" || value === "all" ? undefined : value);

const listQuerySchema = z.object({
  type: z.preprocess(emptyAsUndefined, idSchema.optional()),
  status: z.preprocess(emptyAsUndefined, status.optional()),
  // Aqui "all" é um nome de categoria válido
  category: z.string().trim().max(60).optional(),
  q: z.string().trim().max(200).optional(),
});

export async function list(req: Request, res: Response) {
  const { type, ...filters } = listQuerySchema.parse(req.query);
  const items = await itemsService.listItems(getUserId(req), { ...filters, typeId: type });
  res.json({ items });
}

export async function stats(req: Request, res: Response) {
  res.json({ stats: await itemsService.getStats(getUserId(req)) });
}

export async function categories(req: Request, res: Response) {
  res.json({ categories: await itemsService.listCategories(getUserId(req)) });
}

export async function show(req: Request, res: Response) {
  const { id } = idParamsSchema.parse(req.params);
  res.json({ item: await itemsService.getItem(getUserId(req), id) });
}

export async function create(req: Request, res: Response) {
  const input = createItemSchema.parse(req.body);
  res.status(201).json({ item: await itemsService.createItem(getUserId(req), input) });
}

export async function update(req: Request, res: Response) {
  const { id } = idParamsSchema.parse(req.params);
  const input = updateItemSchema.parse(req.body);
  res.json({ item: await itemsService.updateItem(getUserId(req), id, input) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamsSchema.parse(req.params);
  await itemsService.deleteItem(getUserId(req), id);
  res.status(204).end();
}
