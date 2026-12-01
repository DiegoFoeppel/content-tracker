import pg from "pg";
import { env } from "../env.js";

/** Cria o banco apontado por DATABASE_URL, caso ainda não exista. */
const url = new URL(env.DATABASE_URL);
const database = decodeURIComponent(url.pathname.slice(1));
if (!database) throw new Error("DATABASE_URL precisa terminar com o nome do banco");

url.pathname = "/postgres"; // banco administrativo que sempre existe
const client = new pg.Client({ connectionString: url.toString() });

await client.connect();
try {
  const existing = await client.query("select 1 from pg_database where datname = $1", [database]);
  if (existing.rowCount) {
    console.log(`Banco "${database}" já existe.`);
  } else {
    await client.query(`create database ${client.escapeIdentifier(database)}`);
    console.log(`Banco "${database}" criado.`);
  }
} finally {
  await client.end();
}
