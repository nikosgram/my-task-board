FROM node:20-alpine AS base
WORKDIR /app

COPY package*.json nx.json tsconfig.base.json ./
COPY apps/api ./apps/api
COPY apps/web ./apps/web
COPY prisma ./prisma

RUN npm install
RUN npx prisma generate

RUN npx nx build web
RUN npx nx build api

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/apps/api/main.js"]
