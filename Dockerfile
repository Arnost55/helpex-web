# syntax=docker/dockerfile:1

# helpex-web uses the built-in node:sqlite module, which requires Node >= 22.13.
FROM node:22-bookworm-slim AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_STANDALONE=1

# Baked into the build: basePath and the metadata origin. SITE_URL must not be
# set to an empty string (app/layout.tsx passes it to `new URL()`); it is
# unset below when blank so the layout's helpex.dev fallback applies.
ARG SITE_BASE_PATH=""
ARG SITE_URL=""

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN if [ -n "$SITE_URL" ]; then \
      SITE_URL="$SITE_URL" SITE_BASE_PATH="$SITE_BASE_PATH" npm run build; \
    else \
      unset SITE_URL; \
      SITE_BASE_PATH="$SITE_BASE_PATH" npm run build; \
    fi

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    WAITLIST_DB_PATH=/app/data/waitlist.sqlite3

# Run as a non-root user (uid 1001).
RUN groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs --create-home nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Writable volume for the SQLite stores, recreated empty so no build-time state
# can leak from the builder into the runtime image.
RUN rm -rf /app/data \
    && mkdir -p /app/data \
    && chown -R nextjs:nodejs /app/data

USER nextjs
EXPOSE 3000
VOLUME ["/app/data"]

# Any response below 500 (including 404 when SITE_BASE_PATH is set) means the
# server is accepting requests on the configured port.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/').then((r) => process.exit(r.status < 500 ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
