# ---------- Etapa 1: dependencias de producción ----------
FROM node:20-slim AS deps
WORKDIR /app
# Herramientas de compilación solo por si better-sqlite3 no trae binario precompilado
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
COPY package.json ./
RUN npm install --omit=dev

# ---------- Etapa 2: imagen final ligera, sin root ----------
FROM node:20-slim
ENV NODE_ENV=production \
    PORT=3000 \
    DB_PATH=/data/tareas.db
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY public ./public
RUN mkdir -p /data && chown -R node:node /data /app
USER node
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD node -e "fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
