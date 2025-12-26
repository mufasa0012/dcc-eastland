# 1. Base image for installing dependencies
FROM node:18-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install

# 2. Builder image
FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Environment variables needed for the build
# You might need to pass these as build arguments
# For now, providing placeholder values
ENV NEXT_PUBLIC_FIREBASE_API_KEY=dummy
ENV NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=dummy
ENV NEXT_PUBLIC_FIREBASE_PROJECT_ID=dummy
ENV NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=dummy
ENV NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=dummy
ENV NEXT_PUBLIC_FIREBASE_APP_ID=dummy
ENV NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT=dummy
ENV NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY=dummy

RUN npm run build

# 3. Production image
FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["npm", "start"]
