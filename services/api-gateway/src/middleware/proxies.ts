import type { Request, Response } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { config } from "../config/index.js";

function createServiceProxy(
  serviceName: string,
  target: string,
  paths: string[],
) {
  return createProxyMiddleware<Request, Response>({
    target,
    changeOrigin: true,

    pathFilter: paths,

    proxyTimeout: 30_000,
    timeout: 35_000,

    xfwd: true,

    on: {
      error: (error, _req, res) => {
        console.error(`[API Gateway] ${serviceName} error:`, error.message);
        if (
          res &&
          "headersSent" in res &&
          !res.headersSent &&
          typeof (res as any).status === "function"
        ) {
          (res as Response).status(503).json({
            success: false,
            message: `Service ${serviceName} is currently unavailable`,
          });
        }
      },
    },
  });
}

export const authProxy = createServiceProxy(
  "auth-service",
  config.authServiceUrl,
  ["/api/auth", "/api/session", "/api/admin/verify", "/api/admin/users"],
);

export const catalogProxy = createServiceProxy(
  "catalog-service",
  config.catalogServiceUrl,
  ["/api/books", "/api/admin/books"],
);

export const ordersProxy = createServiceProxy(
  "orders-service",
  config.ordersServiceUrl,
  ["/api/orders", "/api/admin/orders", "/api/admin/stats"],
);
