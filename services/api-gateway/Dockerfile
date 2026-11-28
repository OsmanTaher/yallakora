FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY services/api-gateway/package.json ./services/api-gateway/

RUN npm ci --workspace=packages/contracts --workspace=services/api-gateway

COPY packages/contracts ./packages/contracts
RUN npm run build --workspace=packages/contracts

COPY services/api-gateway ./services/api-gateway
RUN npm run build --workspace=services/api-gateway

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY services/api-gateway/package.json ./services/api-gateway/

RUN npm ci --omit=dev --workspace=packages/contracts --workspace=services/api-gateway

COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=builder /app/services/api-gateway/dist ./services/api-gateway/dist

EXPOSE 5000
CMD ["node", "services/api-gateway/dist/server.js"]
