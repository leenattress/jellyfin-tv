# Stage 1: build the static app (Node + pnpm, never shipped)
FROM node:22-alpine AS build
WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

# Stage 2: serve the static build only (no Node)
FROM nginx:alpine
LABEL org.opencontainers.image.source="https://github.com/leenattress/jellyfin-tv"
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
# Generates config.json from SEED/SERVER_URL/WATERSHED_HOUR env vars (or
# copies a mounted /config/config.json) before nginx starts.
COPY docker-entrypoint.d/40-generate-config.sh /docker-entrypoint.d/40-generate-config.sh
RUN chmod +x /docker-entrypoint.d/40-generate-config.sh

EXPOSE 7777
