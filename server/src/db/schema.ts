import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const contentStatusEnum = pgEnum("content_status", [
  "backlog", // Quero ver / ler
  "in_progress", // Em andamento
  "completed", // Concluído
  "paused", // Pausado / Abandonado
]);

const createdAt = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();
const progressNumber = (name: string) =>
  numeric(name, { precision: 10, scale: 2, mode: "number" });

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
});

export const contentTypes = pgTable(
  "content_types",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(), // Ex: "Curso", "Podcast"
    icon: text("icon").notNull(), // Chave de um ícone conhecido pelo frontend
    defaultUnit: text("default_unit").notNull(), // Ex: "aulas", "páginas"
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex("content_types_user_name_idx").on(table.userId, sql`lower(${table.name})`),
    // Alvo da chave estrangeira composta de study_items
    unique("content_types_id_user_unique").on(table.id, table.userId),
  ],
);

export const studyItems = pgTable(
  "study_items",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    typeId: integer("type_id").notNull(),

    title: text("title").notNull(),
    status: contentStatusEnum("status").notNull().default("backlog"),
    category: text("category").notNull(), // Ex: "Backend", "Alemão", "Leitura"
    platform: text("platform"), // Ex: "Udemy", "YouTube", "Kindle"
    originalUrl: text("original_url"),
    description: text("description"), // Resumo curto para o card
    notes: text("notes"), // Anotações em Markdown

    progressCurrent: progressNumber("progress_current").notNull().default(0),
    progressTotal: progressNumber("progress_total"), // null = sem medida definida
    unit: text("unit").notNull(),

    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // Garante no banco que o tipo pertence ao mesmo usuário do item.
    // Sem "restrict": excluir um usuário precisa cascatear para as duas tabelas.
    foreignKey({
      name: "study_items_type_owner_fk",
      columns: [table.typeId, table.userId],
      foreignColumns: [contentTypes.id, contentTypes.userId],
    }),
    index("study_items_user_idx").on(table.userId, table.updatedAt),
    check(
      "study_items_progress_check",
      sql`${table.progressCurrent} >= 0 and (${table.progressTotal} is null or (${table.progressTotal} > 0 and ${table.progressCurrent} <= ${table.progressTotal}))`,
    ),
  ],
);

export type ContentStatus = (typeof contentStatusEnum.enumValues)[number];
