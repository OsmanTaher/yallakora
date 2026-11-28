import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const entrypoints = {
  auth: "services/auth-service/dist/server.js",
  catalog: "services/catalog-service/dist/server.js",
  orders: "services/orders-service/dist/server.js",
  notifications: "services/notifications-service/dist/worker.js",
  gateway: "services/api-gateway/dist/server.js",
};

// Render's fromService.hostport value is "hostname:port" (without a scheme).
// Existing services expect *_SERVICE_URL values such as "http://hostname:port".
const serviceUrlBindings = [
  ["AUTH_SERVICE_URL", "AUTH_SERVICE_HOSTPORT"],
  ["CATALOG_SERVICE_URL", "CATALOG_SERVICE_HOSTPORT"],
  ["ORDERS_SERVICE_URL", "ORDERS_SERVICE_HOSTPORT"],
];

for (const [urlKey, hostportKey] of serviceUrlBindings) {
  const hostport = process.env[hostportKey]?.trim();
  if (!hostport) continue;

  const url = new URL(`http://${hostport}`);
  if (!url.hostname || !url.port) {
    throw new Error(`Invalid Render host:port in ${hostportKey}`);
  }

  process.env[urlKey] = url.origin;
}

const serviceName = process.argv[2];
const entrypoint = entrypoints[serviceName];

if (!entrypoint) {
  throw new Error(
    `Unknown service "${serviceName}". Expected one of: ${Object.keys(entrypoints).join(", ")}`,
  );
}

await import(pathToFileURL(resolve(process.cwd(), entrypoint)).href);
