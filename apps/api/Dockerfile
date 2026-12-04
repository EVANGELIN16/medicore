
# Stage 1: Build TypeScript application
FROM node:24-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json

RUN npm ci --workspace=@medicore/api --include-workspace-root=false

COPY apps/api ./apps/api

RUN npm run build -w @medicore/api


# Stage 2: Production runtime
FROM node:24-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json

RUN npm ci --omit=dev --workspace=@medicore/api --include-workspace-root=false \
    && npm cache clean --force

COPY --from=builder /app/apps/api/dist ./apps/api/dist

USER node

EXPOSE 5000

CMD ["node", "apps/api/dist/server.js"]
