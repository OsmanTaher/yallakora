
function readServiceUrl(
  key: string,
  fallback: string
): string {
  const value = process.env[key]?.trim() || fallback;

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error(`Invalid URL configured for ${key}`);
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error(`${key} must use HTTP or HTTPS`);
  }

  return url.origin;
}

const port = Number(process.env.PORT ?? 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid API Gateway PORT");
}

export const config = {
  port,

  nodeEnv: process.env.NODE_ENV ?? "development",

  authServiceUrl: readServiceUrl(
    "AUTH_SERVICE_URL",
    "http://localhost:5001"
  ),

  catalogServiceUrl: readServiceUrl(
    "CATALOG_SERVICE_URL",
    "http://localhost:5002"
  ),

  ordersServiceUrl: readServiceUrl(
    "ORDERS_SERVICE_URL",
    "http://localhost:5003"
  ),

  corsOrigins: (
    process.env.CORS_ORIGINS ??
    "http://localhost:3000"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
