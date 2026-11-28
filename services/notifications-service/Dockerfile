FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY services/notifications-service/package.json ./services/notifications-service/

RUN npm ci --workspace=packages/contracts --workspace=services/notifications-service

COPY packages/contracts ./packages/contracts
RUN npm run build --workspace=packages/contracts

COPY services/notifications-service ./services/notifications-service
RUN npm run build --workspace=services/notifications-service

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY services/notifications-service/package.json ./services/notifications-service/

RUN npm ci --omit=dev --workspace=packages/contracts --workspace=services/notifications-service

COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=builder /app/services/notifications-service/dist ./services/notifications-service/dist

CMD ["node", "services/notifications-service/dist/worker.js"]
