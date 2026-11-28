import { Router } from "express";
import { requireInternalSecret } from "../middleware/requireInternalSecret.js";
import { getInternalStatsHandler } from "../controllers/admin.controller.js";

export const internalRouter = Router();

internalRouter.use(requireInternalSecret);

internalRouter.get("/stats", getInternalStatsHandler);
