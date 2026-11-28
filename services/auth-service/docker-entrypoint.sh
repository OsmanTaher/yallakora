#!/bin/sh
set -e

echo "Applying migrations for auth-service..."
npx --workspace=services/auth-service prisma migrate deploy

echo "Starting auth-service..."
exec node services/auth-service/dist/server.js
