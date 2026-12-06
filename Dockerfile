# syntax=docker/dockerfile:1
# One image for Cloud Run: NestJS serves the API under /api and the built React app.

FROM node:26-alpine AS base
ENV npm_config_fetch_retries=5 \
    npm_config_fetch_retry_mintimeout=20000 \
    npm_config_fetch_retry_maxtimeout=120000 \
    npm_config_audit=false \
    npm_config_fund=false

FROM base AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm,sharing=locked npm ci
COPY frontend/ ./
RUN npm run build

FROM base AS backend
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm,sharing=locked npm ci
COPY backend/ ./
RUN npm run build

FROM base AS backend-deps
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm,sharing=locked npm ci --omit=dev --ignore-scripts

# Plain Alpine (same release as node:26-alpine) plus only the node binary: no npm/yarn/corepack.
FROM alpine:3.25 AS runtime
RUN apk add --no-cache libstdc++ libgcc libatomic \
    && addgroup -S node && adduser -S node -G node
COPY --from=base /usr/local/bin/node /usr/local/bin/node
ENV NODE_ENV=production \
    PORT=8080 \
    CLIENT_DIR=/app/client
WORKDIR /app
COPY --from=backend-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=backend --chown=node:node /app/backend/package.json ./package.json
COPY --from=backend --chown=node:node /app/backend/dist ./dist
COPY --from=frontend --chown=node:node /app/frontend/dist ./client
USER node
EXPOSE 8080
CMD ["node", "dist/main.js"]
