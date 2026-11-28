#!/bin/sh
set -e

echo "Applying migrations for orders-service..."
npx --workspace=services/orders-service prisma migrate deploy

echo "Starting orders-service..."
exec node services/orders-service/dist/server.js
