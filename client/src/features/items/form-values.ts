import { z } from "zod";
import { STATUSES, type Item, type ItemPayload } from "./model";

/** O formulário trabalha com strings; o schema converte para o formato da API. */
export type ItemFormValues = Record<keyof ItemPayload, string>;

export const emptyValues: ItemFormValues = {
  title: "",
  typeId: "",
  status: "backlog",
  category: "",
  platform: "",
  originalUrl: "",
  description: "",
  progressCurrent: "",
  progressTotal: "",
  unit: "",
};

const toDecimal = (value: number) => String(value).replace(".", ",");

export const toValues = (item: Item): ItemFormValues => ({
  title: item.title,
  typeId: String(item.typeId),
  status: item.status,
  category: item.category,
  platform: item.platform ?? "",
  originalUrl: item.originalUrl ?? "",
  description: item.description ?? "",
  progressCurrent: toDecimal(item.progressCurrent),
  progressTotal: item.progressTotal === null ? "" : toDecimal(item.progressTotal),
  unit: item.unit,
});

const required = (max: number) =>
  z.string().trim().min(1, "Campo obrigatório").max(max, `Máximo de ${max} caracteres`);
const optional = (max: number) => z.string().trim().max(max, `Máximo de ${max} caracteres`);

/** Aceita vírgula ou ponto decimal. Vazio vira `null`. */
const amount = z
  .string()
  .trim()
  .regex(/^(\d+([.,]\d{1,2})?)?$/, "Use um número com até 2 casas decimais")
  .transform((value) => (value === "" ? null : Number(value.replace(",", "."))))
  .refine((value) => value === null || value <= 1_000_000, "Valor alto demais");

export const itemSchema = z
  .object({
    title: required(200),
    typeId: z.string().min(1, "Escolha um tipo").transform(Number),
    status: z.enum(STATUSES),
    category: required(60),
    platform: optional(60),
    originalUrl: z.union([
      z.literal(""),
      z
        .string()
        .trim()
        .pipe(z.url({ protocol: /^https?$/, error: "Use um link http ou https" })),
    ]),
    description: optional(500),
    progressCurrent: amount.transform((value) => value ?? 0),
    progressTotal: amount.refine((value) => value !== 0, "O total precisa ser maior que zero"),
    unit: required(20),
  })
  .refine(
    // Ao concluir, o servidor iguala o progresso ao total
    ({ status, progressCurrent, progressTotal }) =>
      status === "completed" || progressTotal === null || progressCurrent <= progressTotal,
    { path: ["progressCurrent"], message: "Não pode passar do total" },
  );
