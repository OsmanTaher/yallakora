FROM node:22-alpine AS builder
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY services/orders-service/package.json ./services/orders-service/

RUN npm ci --workspace=packages/contracts --workspace=services/orders-service

COPY packages/contracts ./packages/contracts
RUN npm run build --workspace=packages/contracts

COPY services/orders-service ./services/orders-service
RUN npx --workspace=services/orders-service prisma generate
RUN npm run build --workspace=services/orders-service

FROM node:22-alpine AS runner
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY services/orders-service/package.json ./services/orders-service/

RUN npm ci --omit=dev --workspace=packages/contracts --workspace=services/orders-service

COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=builder /app/services/orders-service/prisma ./services/orders-service/prisma
COPY --from=builder /app/services/orders-service/src/generated ./services/orders-service/src/generated
COPY --from=builder /app/services/orders-service/src/generated ./services/orders-service/dist/generated
COPY --from=builder /app/services/orders-service/dist ./services/orders-service/dist
COPY services/orders-service/docker-entrypoint.sh ./services/orders-service/docker-entrypoint.sh
RUN chmod +x ./services/orders-service/docker-entrypoint.sh

EXPOSE 5003
ENTRYPOINT ["./services/orders-service/docker-entrypoint.sh"]
