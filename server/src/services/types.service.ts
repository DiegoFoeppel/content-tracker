import { and, asc, count, eq, getTableColumns } from "drizzle-orm";
import { db } from "../db/index.js";
import { contentTypes, studyItems } from "../db/schema.js";
import {
  HttpError,
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
  pgErrorCode,
} from "../lib/errors.js";

type TypeInput = { name: string; icon: string; defaultUnit: string };

const { userId: _userId, createdAt: _createdAt, ...publicColumns } = getTableColumns(contentTypes);

const ownedBy = (userId: number, typeId: number) =>
  and(eq(contentTypes.id, typeId), eq(contentTypes.userId, userId));

const notFound = () => new HttpError(404, "Tipo não encontrado");

function rethrowDuplicate(error: unknown): never {
  if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) {
    throw new HttpError(409, "Você já tem um tipo com esse nome");
  }
  throw error;
}

export function listTypes(userId: number) {
  return db
    .select({ ...publicColumns, itemCount: count(studyItems.id) })
    .from(contentTypes)
    .leftJoin(
      studyItems,
      and(eq(studyItems.typeId, contentTypes.id), eq(studyItems.userId, userId)),
    )
    .where(eq(contentTypes.userId, userId))
    .groupBy(contentTypes.id)
    .orderBy(asc(contentTypes.id));
}

export async function createType(userId: number, input: TypeInput) {
  const [created] = await db
    .insert(contentTypes)
    .values({ ...input, userId })
    .returning(publicColumns)
    .catch(rethrowDuplicate);
  return { ...created!, itemCount: 0 };
}

export async function updateType(userId: number, typeId: number, input: Partial<TypeInput>) {
  const [updated] = await db
    .update(contentTypes)
    .set(input)
    .where(ownedBy(userId, typeId))
    .returning(publicColumns)
    .catch(rethrowDuplicate);
  if (!updated) throw notFound();
  return updated;
}

export async function deleteType(userId: number, typeId: number) {
  const deleted = await db
    .delete(contentTypes)
    .where(ownedBy(userId, typeId))
    .returning({ id: contentTypes.id })
    .catch((error: unknown) => {
      if (pgErrorCode(error) === PG_FOREIGN_KEY_VIOLATION) {
        throw new HttpError(409, "Este tipo tem itens. Mova ou exclua os itens antes.");
      }
      throw error;
    });
  if (deleted.length === 0) throw notFound();
}
