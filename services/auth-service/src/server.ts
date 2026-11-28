import "dotenv/config";

import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";

import cors from "cors";
import helmet from "helmet";

import { toNodeHandler, fromNodeHeaders } from "better-auth/node";

import { auth } from "./auth.js";
import { prisma } from "./lib/prisma.js";

import { authRouter } from "./routes/auth.routes.js";
import { adminRouter } from "./routes/admin.routes.js";
import { internalRouter } from "./routes/internal.routes.js";

const app = express();

const PORT = Number(process.env.PORT ?? 5001);

const allowedOrigins = (
  process.env.TRUSTED_ORIGINS ??
  process.env.CLIENT_URL ??
  "http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["set-auth-token"],
  }),
);

app.get("/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      success: true,
      service: "auth-service",
      status: "healthy",
      database: "connected",
    });
  } catch {
    return res.status(503).json({
      success: false,
      service: "auth-service",
      status: "unhealthy",
      database: "disconnected",
    });
  }
});

app.use("/api/auth", express.json({ limit: "2mb" }), authRouter);

app.all("/api/auth/*", toNodeHandler(auth));

app.use(express.json({ limit: "2mb" }));

app.get(
  "/api/session",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });

      if (!session) {
        return res.status(401).json({
          success: false,
          message: "Unauthenticated",
        });
      }

      return res.status(200).json({
        success: true,
        data: session,
      });
    } catch (error) {
      next(error);
    }
  },
);

app.use("/api/admin", adminRouter);

app.use("/internal", internalRouter);

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Auth Service Error:", error);

  if (res.headersSent) return;

  return res.status(500).json({
    success: false,
    message: error instanceof Error ? error.message : "Internal server error",
  });
});

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Auth Service running on port ${PORT}`);
});

const shutdown = async () => {
  console.log("Shutting down Auth Service...");

  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
