import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { contentTypes, users } from "../db/schema.js";
import { DEFAULT_CONTENT_TYPES } from "../lib/default-types.js";
import { HttpError } from "../lib/errors.js";

const BCRYPT_ROUNDS = 12;

// Comparado quando o e-mail não existe, para o tempo de resposta não revelar quem tem conta.
const DUMMY_HASH = bcrypt.hashSync("usuario-inexistente", BCRYPT_ROUNDS);

const publicColumns = { id: users.id, name: users.name, email: users.email };

export async function register(input: { name: string; email: string; password: string }) {
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  return db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({ name: input.name, email: input.email, passwordHash })
      .onConflictDoNothing({ target: users.email })
      .returning(publicColumns);

    if (!user) throw new HttpError(409, "Este e-mail já está cadastrado");

    await tx
      .insert(contentTypes)
      .values(DEFAULT_CONTENT_TYPES.map((type) => ({ ...type, userId: user.id })));

    return user;
  });
}

export async function login(input: { email: string; password: string }) {
  const [found] = await db.select().from(users).where(eq(users.email, input.email));

  const passwordMatches = await bcrypt.compare(input.password, found?.passwordHash ?? DUMMY_HASH);
  if (!found || !passwordMatches) throw new HttpError(401, "E-mail ou senha incorretos");

  return { id: found.id, name: found.name, email: found.email };
}

export async function findUser(userId: number) {
  const [user] = await db.select(publicColumns).from(users).where(eq(users.id, userId));
  return user;
}
