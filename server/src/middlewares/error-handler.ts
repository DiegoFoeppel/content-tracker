import type { ErrorRequestHandler } from "express";
import { z, ZodError } from "zod";
import { HttpError } from "../lib/errors.js";

/** Erros do `express.json()` trazem o status HTTP na própria instância. */
const bodyParserError = z.object({ type: z.string(), status: z.number().min(400).max(499) });

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof ZodError) {
    const { fieldErrors, formErrors } = z.flattenError(error);
    return res.status(400).json({
      message: formErrors[0] ?? "Dados inválidos",
      fieldErrors,
    });
  }

  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message });
  }

  const parserError = bodyParserError.safeParse(error);
  if (parserError.success) {
    return res.status(parserError.data.status).json({ message: "Corpo da requisição inválido" });
  }

  console.error(error);
  return res.status(500).json({ message: "Erro interno do servidor" });
};
