import { Router } from "express";
import { requireInternalSecret } from "../middleware/requireInternalSecret.js";
import { getUserOrderCountsHandler } from "../controllers/order.controller.js";

export const internalRouter = Router();

internalRouter.use(requireInternalSecret);

internalRouter.get("/user-order-counts", getUserOrderCountsHandler);
