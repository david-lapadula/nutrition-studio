#!/bin/sh
set -e

echo "Applying database migrations..."
npx prisma migrate deploy

echo "Starting Nutrition Studio on port ${PORT:-3001}..."
exec npx next start -p "${PORT:-3001}" -H 0.0.0.0
