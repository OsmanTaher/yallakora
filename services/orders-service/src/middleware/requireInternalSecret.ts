import type { Request, Response, NextFunction } from "express";

export function requireInternalSecret(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const configuredSecret = process.env.INTERNAL_SERVICE_SECRET;
  const providedSecret = req.headers["x-internal-service-secret"];

  if (!configuredSecret || providedSecret !== configuredSecret) {
    return res.status(403).json({
      success: false,
      message: "Forbidden - Invalid internal service secret",
    });
  }

  next();
}
