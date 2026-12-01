import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { progressPercent, resolveProgress, type ProgressState } from "./progress.js";

const state = (
  status: ProgressState["status"],
  progressCurrent: number,
  progressTotal: number | null = 100,
): ProgressState => ({ status, progressCurrent, progressTotal });

describe("resolveProgress", () => {
  it("marcar como concluído leva o progresso até o total", () => {
    const result = resolveProgress(state("in_progress", 5), state("completed", 5));
    assert.deepEqual(result, state("completed", 100));
  });

  it("chegar ao total conclui o item", () => {
    const result = resolveProgress(state("in_progress", 5), state("in_progress", 100));
    assert.equal(result.status, "completed");
  });

  it("avançar um item do backlog inicia o andamento", () => {
    const result = resolveProgress(state("backlog", 0), state("backlog", 1));
    assert.equal(result.status, "in_progress");
  });

  it("reduzir o progresso de um concluído volta para em andamento", () => {
    const result = resolveProgress(state("completed", 100), state("completed", 90));
    assert.equal(result.status, "in_progress");
  });

  it("aumentar o total de um concluído volta para em andamento", () => {
    const result = resolveProgress(state("completed", 100), state("completed", 100, 120));
    assert.equal(result.status, "in_progress");
  });

  it("status escolhido na mesma edição vence", () => {
    const result = resolveProgress(state("in_progress", 5), state("paused", 100));
    assert.deepEqual(result, state("paused", 100));
  });

  it("não recalcula o status quando o progresso não mudou", () => {
    const result = resolveProgress(state("in_progress", 100), state("in_progress", 100));
    assert.equal(result.status, "in_progress");
  });

  it("recusa progresso maior que o total", () => {
    assert.throws(() => resolveProgress(state("backlog", 0), state("backlog", 101)));
  });

  it("na criação, concluído preenche o total", () => {
    const result = resolveProgress(null, state("completed", 0, 200));
    assert.equal(result.progressCurrent, 200);
  });

  it("na criação, progresso maior que zero inicia o andamento", () => {
    assert.equal(resolveProgress(null, state("backlog", 10)).status, "in_progress");
  });

  it("concluído sem total continua concluído ao ganhar um total", () => {
    const result = resolveProgress(state("completed", 0, null), state("completed", 0, 50));
    assert.deepEqual(result, state("completed", 50, 50));
  });
});

describe("progressPercent", () => {
  it("calcula a partir das unidades", () => {
    assert.equal(progressPercent(state("in_progress", 10, 200)), 5);
    assert.equal(progressPercent(state("in_progress", 2.5, 10)), 25);
  });

  it("não perde 1% por causa de ponto flutuante", () => {
    assert.equal(progressPercent(state("in_progress", 29, 100)), 29);
    assert.equal(progressPercent(state("in_progress", 0.29, 1)), 29);
  });

  it("não arredonda para 100 antes de terminar", () => {
    assert.equal(progressPercent(state("in_progress", 999, 1000)), 99);
  });

  it("sem total depende do status", () => {
    assert.equal(progressPercent(state("completed", 0, null)), 100);
    assert.equal(progressPercent(state("in_progress", 3, null)), 0);
  });
});
