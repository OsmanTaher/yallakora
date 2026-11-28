FROM node:22-alpine AS builder
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY services/catalog-service/package.json ./services/catalog-service/

RUN npm ci --workspace=packages/contracts --workspace=services/catalog-service

COPY packages/contracts ./packages/contracts
RUN npm run build --workspace=packages/contracts

COPY services/catalog-service ./services/catalog-service
RUN npx --workspace=services/catalog-service prisma generate
RUN npm run build --workspace=services/catalog-service

FROM node:22-alpine AS runner
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY services/catalog-service/package.json ./services/catalog-service/

RUN npm ci --omit=dev --workspace=packages/contracts --workspace=services/catalog-service

COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=builder /app/services/catalog-service/prisma ./services/catalog-service/prisma
COPY --from=builder /app/services/catalog-service/src/generated ./services/catalog-service/src/generated
COPY --from=builder /app/services/catalog-service/src/generated ./services/catalog-service/dist/generated
COPY --from=builder /app/services/catalog-service/dist ./services/catalog-service/dist
COPY services/catalog-service/docker-entrypoint.sh ./services/catalog-service/docker-entrypoint.sh
RUN chmod +x ./services/catalog-service/docker-entrypoint.sh

EXPOSE 5002
ENTRYPOINT ["./services/catalog-service/docker-entrypoint.sh"]
