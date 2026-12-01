import { z } from "zod";
import { ApiError, type FieldErrors } from "./api";

z.config(z.locales.pt());

/** Valida no cliente; devolve os dados ou os erros por campo. */
export function validate<T extends z.ZodType>(
  schema: T,
  values: unknown,
): { data: z.output<T>; errors?: never } | { data?: never; errors: FieldErrors } {
  const result = schema.safeParse(values);
  if (result.success) return { data: result.data };

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "");
    (errors[field] ??= []).push(issue.message);
  }
  return { errors };
}

export const serverFieldErrors = (error: unknown): FieldErrors =>
  error instanceof ApiError ? error.fieldErrors : {};
