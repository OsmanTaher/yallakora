import { Router } from "express";
import { requireAdmin } from "../middleware/requireAdmin.js";
import {
  verifyAdminHandler,
  getAdminUsersHandler,
} from "../controllers/admin.controller.js";

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get("/verify", verifyAdminHandler);
adminRouter.get("/users", getAdminUsersHandler);
