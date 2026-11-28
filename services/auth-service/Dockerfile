FROM node:22-alpine AS builder
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY services/auth-service/package.json ./services/auth-service/

RUN npm ci --workspace=packages/contracts --workspace=services/auth-service

COPY packages/contracts ./packages/contracts
RUN npm run build --workspace=packages/contracts

COPY services/auth-service ./services/auth-service
RUN npx --workspace=services/auth-service prisma generate
RUN npm run build --workspace=services/auth-service

FROM node:22-alpine AS runner
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY packages/contracts/package.json ./packages/contracts/
COPY services/auth-service/package.json ./services/auth-service/

RUN npm ci --omit=dev --workspace=packages/contracts --workspace=services/auth-service

COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=builder /app/services/auth-service/prisma ./services/auth-service/prisma
COPY --from=builder /app/services/auth-service/src/generated ./services/auth-service/src/generated
COPY --from=builder /app/services/auth-service/src/generated ./services/auth-service/dist/generated
COPY --from=builder /app/services/auth-service/dist ./services/auth-service/dist
COPY services/auth-service/docker-entrypoint.sh ./services/auth-service/docker-entrypoint.sh
RUN chmod +x ./services/auth-service/docker-entrypoint.sh

EXPOSE 5001
ENTRYPOINT ["./services/auth-service/docker-entrypoint.sh"]
