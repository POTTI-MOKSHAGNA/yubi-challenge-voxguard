FROM node:24-alpine

WORKDIR /app

# Copy root manifests
COPY package.json ./

# Copy backend & install pinned dependencies
COPY src/backend/package*.json ./src/backend/
RUN npm ci --prefix src/backend --omit=dev

# Copy frontend & build production bundle
COPY src/frontend/package*.json ./src/frontend/
RUN npm ci --prefix src/frontend
COPY src/frontend ./src/frontend
RUN npm run build --prefix src/frontend

# Copy backend source & tests
COPY src/backend ./src/backend
COPY tests ./tests

ENV NODE_ENV=production
ENV PORT=5000
ENV USE_IN_MEMORY_DB=true
ENV AI_PROVIDER=mock

EXPOSE 5000

CMD ["node", "src/backend/server.js"]
