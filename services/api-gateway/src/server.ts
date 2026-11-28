import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";

import { config } from "./config/index.js";
import { authProxy, catalogProxy, ordersProxy } from "./middleware/proxies.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      return callback(null, config.corsOrigins.includes(origin));
    },

    credentials: true,

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],

    exposedHeaders: ["set-auth-token"],
  }),
);

app.get("/api/health", async (_req, res) => {
  const checkService = async (url: string) => {
    try {
      const resp = await fetch(`${url}/health`, {
        signal: AbortSignal.timeout(2000),
      });
      return resp.ok ? "healthy" : "unhealthy";
    } catch {
      return "unreachable";
    }
  };

  const [authStatus, catalogStatus, ordersStatus] = await Promise.all([
    checkService(config.authServiceUrl),
    checkService(config.catalogServiceUrl),
    checkService(config.ordersServiceUrl),
  ]);

  const allHealthy =
    authStatus === "healthy" &&
    catalogStatus === "healthy" &&
    ordersStatus === "healthy";

  return res.status(allHealthy ? 200 : 503).json({
    success: allHealthy,
    service: "api-gateway",
    status: allHealthy ? "healthy" : "degraded",
    upstream: {
      auth: { url: config.authServiceUrl, status: authStatus },
      catalog: { url: config.catalogServiceUrl, status: catalogStatus },
      orders: { url: config.ordersServiceUrl, status: ordersStatus },
    },
  });
});

app.use(authProxy);
app.use(catalogProxy);
app.use(ordersProxy);

app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("[API Gateway Error]:", error);

    if (res.headersSent) return;

    res.status(500).json({
      success: false,
      message: "API Gateway internal error",
    });
  },
);

const server = app.listen(config.port, "0.0.0.0", () => {
  console.log(`API Gateway running on port ${config.port}`);
  console.log("Registered upstream services:");
  console.log(`Auth: ${config.authServiceUrl}`);
  console.log(`Catalog: ${config.catalogServiceUrl}`);
  console.log(`Orders: ${config.ordersServiceUrl}`);
});

async function shutdown(signal: string) {
  console.log(`${signal} received. Shutting down API Gateway...`);

  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
