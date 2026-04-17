# Build Stage
FROM node:20-alpine AS build

WORKDIR /app

# Copy root workspace files
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/

# Install dependencies
RUN npm install

# Copy backend source and build
COPY backend/ ./backend/
WORKDIR /app/backend
RUN npm run build

# Production Stage
FROM node:20-alpine AS production

WORKDIR /app

# Only copy what's needed for production
COPY backend/package.json ./
# Run production-only install
RUN npm install --omit=dev

# Copy compiled files and migrations from build stage
COPY --from=build /app/backend/dist ./dist
COPY --from=build /app/backend/migrations ./migrations

EXPOSE 5000

ENV NODE_ENV=production

CMD ["node", "dist/index.js"]
