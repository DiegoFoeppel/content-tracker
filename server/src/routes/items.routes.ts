import { Router } from "express";
import * as itemsController from "../controllers/items.controller.js";
import { requireAuth } from "../middlewares/require-auth.js";

export const itemsRoutes = Router();

itemsRoutes.use(requireAuth);
itemsRoutes.get("/", itemsController.list);
itemsRoutes.post("/", itemsController.create);
// Rotas fixas antes de "/:id"
itemsRoutes.get("/stats", itemsController.stats);
itemsRoutes.get("/categories", itemsController.categories);
itemsRoutes.get("/:id", itemsController.show);
itemsRoutes.patch("/:id", itemsController.update);
itemsRoutes.delete("/:id", itemsController.remove);
