import { Router } from "express";
import {
  registerHandler,
  loginHandler,
  meHandler,
  profileHandler,
  deleteAccountHandler,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";

export const authRouter = Router();

authRouter.post("/register", registerHandler);
authRouter.post("/login", loginHandler);
authRouter.get("/me", meHandler);

authRouter.put("/profile", requireAuth, profileHandler);
authRouter.delete("/account", requireAuth, deleteAccountHandler);
