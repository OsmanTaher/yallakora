import "dotenv/config";

import express from "express";
import helmet from "helmet";

import { prisma } from "./lib/prisma.js";

import { productRouter, adminProductRouter } from "./routes/product.routes.js";
import { internalRouter } from "./routes/internal.routes.js";

const app = express();

const PORT = Number(process.env.PORT ?? 5002);

app.disable("x-powered-by");

app.use(helmet());

app.use(
  express.json({
    limit: "5mb",
  }),
);

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.json({
      success: true,
      service: "catalog-service",
      status: "healthy",
      database: "connected",
    });
  } catch {
    return res.status(503).json({
      success: false,
      service: "catalog-service",
      status: "unhealthy",
      database: "disconnected",
    });
  }
});

app.use("/internal", internalRouter);

app.use("/api/books", productRouter);

app.use("/api/admin/books", adminProductRouter);

// API not found
app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    message: "Catalog API route not found",
  });
});

app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("[Catalog Service Error]:", error);

    if (res.headersSent) return;

    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Internal server error",
    });
  },
);

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Catalog Service running on port ${PORT}`);
});

async function shutdown(signal: string) {
  console.log(`${signal}: shutting down Catalog Service`);

  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
