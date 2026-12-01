import { and, asc, count, desc, eq, getTableColumns, ilike } from "drizzle-orm";
import { db } from "../db/index.js";
import { contentTypes, studyItems, type ContentStatus } from "../db/schema.js";
import { HttpError, PG_FOREIGN_KEY_VIOLATION, pgErrorCode } from "../lib/errors.js";
import { progressPercent, resolveProgress } from "../lib/progress.js";

type ItemRow = typeof studyItems.$inferSelect;
type ItemData = Omit<ItemRow, "id" | "userId" | "createdAt" | "updatedAt">;

export type NewItemInput = Pick<ItemData, "title" | "typeId" | "category" | "unit"> &
  Partial<ItemData>;

export type ItemFilters = {
  typeId?: number;
  status?: ContentStatus;
  category?: string;
  q?: string;
};

const { userId: _userId, ...detailColumns } = getTableColumns(studyItems);
// As anotações podem ser grandes e não aparecem nos cards
const { notes: _notes, ...cardColumns } = detailColumns;

const typeColumns = { id: contentTypes.id, name: contentTypes.name, icon: contentTypes.icon };

const ownedBy = (userId: number, itemId: number) =>
  and(eq(studyItems.id, itemId), eq(studyItems.userId, userId));

const sameOwnerType = and(
  eq(contentTypes.id, studyItems.typeId),
  eq(contentTypes.userId, studyItems.userId),
);

const notFound = () => new HttpError(404, "Item não encontrado");

/** A chave estrangeira composta barra tipos inexistentes ou de outro usuário. */
function rethrowInvalidType(error: unknown): never {
  if (pgErrorCode(error) === PG_FOREIGN_KEY_VIOLATION) {
    throw new HttpError(400, "Tipo de conteúdo inválido");
  }
  throw error;
}

/** Trata `%` e `_` digitados pelo usuário como texto comum. */
const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

export async function listItems(userId: number, filters: ItemFilters) {
  const rows = await db
    .select({ ...cardColumns, type: typeColumns })
    .from(studyItems)
    .innerJoin(contentTypes, sameOwnerType)
    .where(
      and(
        eq(studyItems.userId, userId),
        filters.typeId ? eq(studyItems.typeId, filters.typeId) : undefined,
        filters.status ? eq(studyItems.status, filters.status) : undefined,
        filters.category ? eq(studyItems.category, filters.category) : undefined,
        filters.q ? ilike(studyItems.title, `%${escapeLike(filters.q)}%`) : undefined,
      ),
    )
    .orderBy(desc(studyItems.updatedAt), desc(studyItems.id));

  return rows.map((row) => ({ ...row, percent: progressPercent(row) }));
}

export async function getItem(userId: number, itemId: number) {
  const [row] = await db
    .select({ ...detailColumns, type: typeColumns })
    .from(studyItems)
    .innerJoin(contentTypes, sameOwnerType)
    .where(ownedBy(userId, itemId));

  if (!row) throw notFound();
  return { ...row, percent: progressPercent(row) };
}

export async function createItem(userId: number, input: NewItemInput) {
  const progress = resolveProgress(null, {
    status: input.status ?? "backlog",
    progressCurrent: input.progressCurrent ?? 0,
    progressTotal: input.progressTotal ?? null,
  });

  const [created] = await db
    .insert(studyItems)
    .values({ ...input, ...progress, userId })
    .returning({ id: studyItems.id })
    .catch(rethrowInvalidType);

  return getItem(userId, created!.id);
}

export async function updateItem(userId: number, itemId: number, input: Partial<ItemData>) {
  await db
    .transaction(async (tx) => {
      // Trava a linha: as regras de progresso dependem do estado anterior
      const [current] = await tx
        .select()
        .from(studyItems)
        .where(ownedBy(userId, itemId))
        .for("update");
      if (!current) throw notFound();

      const progress = resolveProgress(current, {
        status: input.status ?? current.status,
        progressCurrent: input.progressCurrent ?? current.progressCurrent,
        progressTotal:
          input.progressTotal === undefined ? current.progressTotal : input.progressTotal,
      });

      await tx
        .update(studyItems)
        .set({ ...input, ...progress })
        .where(ownedBy(userId, itemId));
    })
    .catch(rethrowInvalidType);

  return getItem(userId, itemId);
}

export async function deleteItem(userId: number, itemId: number) {
  const deleted = await db
    .delete(studyItems)
    .where(ownedBy(userId, itemId))
    .returning({ id: studyItems.id });
  if (deleted.length === 0) throw notFound();
}

export async function getStats(userId: number) {
  const rows = await db
    .select({ status: studyItems.status, total: count() })
    .from(studyItems)
    .where(eq(studyItems.userId, userId))
    .groupBy(studyItems.status);

  const byStatus = (status: ContentStatus) =>
    rows.find((row) => row.status === status)?.total ?? 0;
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const completed = byStatus("completed");

  return {
    total,
    inProgress: byStatus("in_progress"),
    completed,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export async function listCategories(userId: number) {
  const rows = await db
    .selectDistinct({ category: studyItems.category })
    .from(studyItems)
    .where(eq(studyItems.userId, userId))
    .orderBy(asc(studyItems.category));
  return rows.map((row) => row.category);
}
