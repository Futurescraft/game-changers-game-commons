# Build from the repository root:  podman build -t game-commons -f Containerfile .
# (works unchanged with `docker build`)

FROM node:24-slim AS build
WORKDIR /app
COPY platform/package.json platform/package-lock.json ./
RUN npm ci
COPY platform/ ./
RUN npm run build

FROM node:24-slim
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    GC_DATA_DIR=/app/data \
    GC_ASSETS_DIR=/app/assets \
    GC_DB_PATH=/var/lib/gc/gc.db
WORKDIR /app
COPY --from=build /app/build ./build
COPY --from=build /app/package.json ./
COPY data ./data
COPY assets/cards ./assets/cards
COPY assets/board ./assets/board
COPY assets/icons ./assets/icons
RUN mkdir -p /var/lib/gc && chown node:node /var/lib/gc
USER node
VOLUME /var/lib/gc
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:3000/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "--no-warnings", "build"]
