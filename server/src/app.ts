import cookieParser from "cookie-parser";
import express from "express";
import { z } from "zod";
import { errorHandler } from "./middlewares/error-handler.js";
import { authRoutes } from "./routes/auth.routes.js";
import { itemsRoutes } from "./routes/items.routes.js";
import { typesRoutes } from "./routes/types.routes.js";

// Mensagens padrão de validação em português
z.config(z.locales.pt());

export const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/auth", authRoutes);
app.use("/types", typesRoutes);
app.use("/items", itemsRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Rota não encontrada" });
});
app.use(errorHandler);
