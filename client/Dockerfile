FROM node:26.15.0-alpine
WORKDIR /workspace
COPY shared/package.json shared/package-lock.json ./shared/
COPY shared/types ./shared/types
COPY shared/tsconfig.json ./shared/
RUN npm ci --prefix shared --include=dev --ignore-scripts --no-audit --no-fund \
    && npm run build --prefix shared
COPY client/package.json client/package-lock.json ./client/
RUN npm ci --prefix client --include=dev --ignore-scripts --no-audit --no-fund
COPY client/ ./client/
RUN chown -R node:node /workspace
WORKDIR /workspace/client
ENV NODE_ENV=development
USER node
EXPOSE 5173
HEALTHCHECK --interval=20s --timeout=5s --start-period=20s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:5173/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
