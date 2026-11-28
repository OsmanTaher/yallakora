import { Router } from "express";
import { requireAdmin } from "../middleware/requireAdmin.js";
import {
  getAdminOrdersHandler,
  updateOrderStatusHandler,
  updateOrderAdminNoteHandler,
  updateOrderPaymentHandler,
  clearAllOrdersHandler,
  getAdminStatsHandler,
} from "../controllers/order.controller.js";

export const adminOrdersRouter = Router();

adminOrdersRouter.use(requireAdmin);

adminOrdersRouter.get("/orders", getAdminOrdersHandler);
adminOrdersRouter.delete("/orders/clear-all", clearAllOrdersHandler);
adminOrdersRouter.patch("/orders/:id/status", updateOrderStatusHandler);
adminOrdersRouter.patch("/orders/:id/note", updateOrderAdminNoteHandler);
adminOrdersRouter.patch("/orders/:id/admin-note", updateOrderAdminNoteHandler);
adminOrdersRouter.patch("/orders/:id/payment", updateOrderPaymentHandler);

adminOrdersRouter.get("/stats", getAdminStatsHandler);
