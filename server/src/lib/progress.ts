import type { ContentStatus } from "../db/schema.js";
import { HttpError } from "./errors.js";

export type ProgressState = {
  status: ContentStatus;
  progressCurrent: number;
  progressTotal: number | null;
};

/**
 * Aplica as regras de sincronização entre status e progresso (SPEC, seção 5).
 *
 * @param previous estado salvo, ou `null` se o item está sendo criado
 * @param next estado pedido, já mesclado com o salvo
 */
export function resolveProgress(
  previous: ProgressState | null,
  next: ProgressState,
): ProgressState {
  const before = previous ?? {
    status: "backlog" as const,
    progressCurrent: 0,
    progressTotal: next.progressTotal,
  };
  const result = { ...next };
  const statusChanged = result.status !== before.status;
  const currentChanged = result.progressCurrent !== before.progressCurrent;
  const totalChanged = result.progressTotal !== before.progressTotal;

  if (result.progressTotal !== null) {
    const justCompleted = statusChanged && result.status === "completed";
    // Item concluído sem medida que acabou de ganhar um total continua concluído
    const gainedTotal =
      result.status === "completed" && before.progressTotal === null && !currentChanged;
    if (justCompleted || gainedTotal) result.progressCurrent = result.progressTotal;

    if (result.progressCurrent > result.progressTotal) {
      throw new HttpError(400, "O progresso não pode passar do total");
    }
  }

  // Status escolhido manualmente vence; sem mudança de progresso, nada a derivar
  const progressChanged = result.progressCurrent !== before.progressCurrent || totalChanged;
  if (statusChanged || !progressChanged) return result;

  const { progressCurrent: current, progressTotal: total } = result;

  if (total !== null && current >= total) {
    result.status = "completed";
  } else if (result.status === "completed" && total !== null) {
    result.status = "in_progress";
  } else if (result.status === "backlog" && current > before.progressCurrent) {
    result.status = "in_progress";
  }
  return result;
}

/** Percentual inteiro de 0 a 100. Só mostra 100 quando realmente terminou. */
export function progressPercent({ status, progressCurrent, progressTotal }: ProgressState) {
  if (progressTotal === null) return status === "completed" ? 100 : 0;
  // A folga corrige o ponto flutuante: (29 / 100) * 100 daria 28.999999999999996
  return Math.floor((progressCurrent * 100) / progressTotal + 1e-9);
}
