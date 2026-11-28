import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";

import { prisma } from "./lib/prisma.js";
import { connectRabbitMQ, closeRabbitMQ } from "./lib/rabbitmq.js";

import { orderRouter } from "./routes/order.routes.js";
import { adminOrdersRouter } from "./routes/admin.routes.js";
import { internalRouter } from "./routes/internal.routes.js";

const app = express();

const PORT = Number(process.env.PORT ?? 5003);

const allowedOrigins = (
  process.env.TRUSTED_ORIGINS ??
  process.env.CLIENT_URL ??
  "http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "2mb" }));

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.json({
      success: true,
      service: "orders-service",
      status: "healthy",
      database: "connected",
    });
  } catch {
    return res.status(503).json({
      success: false,
      service: "orders-service",
      status: "unhealthy",
      database: "disconnected",
    });
  }
});

app.use("/api/orders", orderRouter);

app.use("/api/admin", adminOrdersRouter);

app.use("/internal", internalRouter);

app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    message: "Orders API route not found",
  });
});

app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("[Orders Service Error]:", error);

    if (res.headersSent) return;

    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Internal server error",
    });
  },
);

const server = app.listen(PORT, "0.0.0.0", async () => {
  console.log(`Orders Service running on port ${PORT}`);
  await connectRabbitMQ();
});

async function shutdown(signal: string) {
  console.log(`${signal}: shutting down Orders Service`);

  server.close(async () => {
    await closeRabbitMQ();
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
