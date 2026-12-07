FROM oven/bun:1.3.14-alpine AS bun

FROM node:20.16.0-alpine AS builder
WORKDIR /app

COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
ENV NEXT_STANDALONE=true \
    NEXT_TELEMETRY_DISABLED=1 \
    API_PROXY_TARGET=http://backend:18080
RUN npm run build

FROM node:20.16.0-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=13001

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

USER node
EXPOSE 13001
CMD ["node", "server.js"]
