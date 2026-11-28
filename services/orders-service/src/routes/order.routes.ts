import { Router } from "express";
import { requireAuth, optionalAuth } from "../middleware/requireAuth.js";
import {
  createOrderHandler,
  getMyOrdersHandler,
  getMyOrderByIdHandler,
  submitFeedbackHandler,
} from "../controllers/order.controller.js";

export const orderRouter = Router();

orderRouter.post("/feedback", optionalAuth, submitFeedbackHandler);

orderRouter.post("/", optionalAuth, createOrderHandler);

orderRouter.get("/my-orders", requireAuth, getMyOrdersHandler);
orderRouter.get("/:id", requireAuth, getMyOrderByIdHandler);
