import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // Só é usada por `db:migrate`; `db:generate` funciona sem banco.
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
