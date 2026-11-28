import type { Request, Response, NextFunction } from "express";

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const authUrl = process.env.AUTH_SERVICE_URL ?? "http://localhost:5001";

  try {
    const response = await fetch(`${authUrl.replace(/\/+$/, "")}/api/session`, {
      headers: {
        Authorization: authorization,
      },
      signal: AbortSignal.timeout(5000),
    });

    if (response.status === 401 || response.status === 403) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
    }

    if (!response.ok) {
      return res.status(503).json({
        success: false,
        message: "Authentication service unavailable",
      });
    }

    const result = (await response.json()) as {
      data?: {
        user?: {
          id: string;
          role: string;
        };
      };
    };

    if (!result.data?.user) {
      return res.status(401).json({
        success: false,
        message: "Invalid session",
      });
    }

    if (result.data.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Admin privileges required",
      });
    }

    next();
  } catch (error) {
    console.error("Auth verification failed:", error);

    return res.status(503).json({
      success: false,
      message: "Cannot verify authentication",
    });
  }
}
