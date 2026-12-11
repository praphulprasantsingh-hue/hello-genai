FROM node:26.15.0-alpine AS build

WORKDIR /workspace
COPY server/package.json server/package-lock.json ./server/
COPY shared/package.json shared/package-lock.json ./shared/
COPY server/ ./server/
COPY shared/ ./shared/

RUN npm ci --prefix server --include=dev --ignore-scripts --no-audit --no-fund
RUN npm run build --prefix server

FROM node:26.15.0-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /workspace/shared/package.json /shared/package.json
COPY --from=build /workspace/shared/dist /shared/dist
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund \
    && npm cache clean --force
COPY --from=build --chown=node:node /workspace/server/dist ./dist
COPY --from=build --chown=node:node /workspace/server/migrations ./migrations

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/index.js"]
