import { z } from "zod";

/** Id de rota ou de query. O teto é o maior `integer` do PostgreSQL. */
export const idSchema = z.coerce.number().int().positive().max(2_147_483_647);

export const idParamsSchema = z.object({ id: idSchema });

export const requiredText = (max: number) =>
  z.string().trim().min(1, "Campo obrigatório").max(max, `Máximo de ${max} caracteres`);

/** Chave ausente = não mexe; string vazia ou `null` = limpa o campo. */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo de ${max} caracteres`)
    .transform((value) => value || null)
    .nullable()
    .optional();
