FROM node:20-alpine

# Install dependencies untuk Baileys
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    libc6-compat

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/

# Buat direktori session
RUN mkdir -p /app/session

# Set volume untuk persistensi session
VOLUME ["/app/session"]

# Expose port (untuk health check Railway)
EXPOSE 3000

# Jalankan bot
CMD ["node", "src/index.js"]
