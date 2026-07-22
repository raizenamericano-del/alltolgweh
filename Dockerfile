# ⚡ All Tools KYY - Dockerfile untuk Railway
FROM node:20-slim

WORKDIR /app

# Install dependencies dulu (layer caching)
COPY package*.json ./
RUN npm install --omit=dev

# Salin seluruh kode
COPY . .

ENV NODE_ENV=production
EXPOSE 3000

# Railway otomatis menyediakan env PORT
CMD ["node", "server.js"]
