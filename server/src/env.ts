import { existsSync } from "node:fs";
import { z } from "zod";

// Variáveis já definidas no ambiente têm prioridade sobre o arquivo.
if (existsSync(".env")) process.loadEnvFile(".env");

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  JWT_SECRET: z.string().min(32, "precisa ter pelo menos 32 caracteres"),
  PORT: z.coerce.number().int().positive().default(3333),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Variáveis de ambiente inválidas (veja server/.env.example):");
  console.error(z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
