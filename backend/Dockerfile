# Build Stage
FROM node:20-alpine AS build

WORKDIR /app

# Copy backend package file
COPY package.json ./

# Install dependencies
RUN npm install

# Copy backend source and build
COPY . .
RUN npm run build

# Production Stage
FROM node:20-alpine AS production

WORKDIR /app

# Only copy what's needed for production
COPY package.json ./
# Run production-only install
RUN npm install --omit=dev

# Copy compiled files and migrations from build stage
COPY --from=build /app/dist ./dist
COPY --from=build /app/migrations ./migrations

EXPOSE 5000

ENV NODE_ENV=production

CMD ["sh", "-c", "npx node-pg-migrate up && node dist/index.js"]
