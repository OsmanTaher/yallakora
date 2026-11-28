import type { Request, Response, NextFunction } from "express";
import { requireAuth } from "./requireAuth.js";

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  await requireAuth(req, res, () => {
    if (req.user?.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - Admin privileges required",
      });
    }

    next();
  });
}
