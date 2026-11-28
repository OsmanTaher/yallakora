#!/bin/sh
set -e

echo "Applying migrations for catalog-service..."
npx --workspace=services/catalog-service prisma migrate deploy

echo "Starting catalog-service..."
exec node services/catalog-service/dist/server.js
