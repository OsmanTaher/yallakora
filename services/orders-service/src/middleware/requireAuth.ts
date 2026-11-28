import type { Request, Response, NextFunction } from "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        name: string;
        email: string;
        phone: string;
        role: string;
      };
    }
  }
}

export async function requireAuth(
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
      headers: { Authorization: authorization },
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
          name: string;
          email: string;
          phone: string;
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

    req.user = result.data.user;
    next();
  } catch (error) {
    console.error("Auth verification failed in Orders Service:", error);
    return res.status(503).json({
      success: false,
      message: "Cannot verify authentication",
    });
  }
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return next();
  }

  const authUrl = process.env.AUTH_SERVICE_URL ?? "http://localhost:5001";

  try {
    const response = await fetch(`${authUrl.replace(/\/+$/, "")}/api/session`, {
      headers: { Authorization: authorization },
      signal: AbortSignal.timeout(3000),
    });

    if (response.ok) {
      const result = (await response.json()) as {
        data?: {
          user?: {
            id: string;
            name: string;
            email: string;
            phone: string;
            role: string;
          };
        };
      };

      if (result.data?.user) {
        req.user = result.data.user;
      }
    }
  } catch {}

  next();
}
