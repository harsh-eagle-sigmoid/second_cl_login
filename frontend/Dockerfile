# -----------------------------
# 1. Build Stage
# -----------------------------
FROM node:20-alpine AS builder



WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./ 

# Install dependencies
RUN npm install

# Copy entire project
COPY . .

# Load env variables for Next.js build
ENV NODE_ENV=production

# Build the Next.js application
RUN npm run build


# -----------------------------
# 2. RUN STAGE
# -----------------------------
FROM node:20-alpine AS runner

WORKDIR /app

# Copy build from previous stage
COPY --from=builder /app ./

# Expose port
EXPOSE 3000

# Disable telemetry
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

CMD ["npm", "start"]

