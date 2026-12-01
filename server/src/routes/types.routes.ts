import { Router } from "express";
import * as typesController from "../controllers/types.controller.js";
import { requireAuth } from "../middlewares/require-auth.js";

export const typesRoutes = Router();

typesRoutes.use(requireAuth);
typesRoutes.get("/", typesController.list);
typesRoutes.post("/", typesController.create);
typesRoutes.patch("/:id", typesController.update);
typesRoutes.delete("/:id", typesController.remove);
