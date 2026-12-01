FROM node:lts-alpine

WORKDIR /app

ENV PORT=8080
ENV HOSTNAME=0.0.0.0

COPY chess-frontend/package*.json ./

RUN npm ci --include=dev

COPY ./chess-frontend .

RUN npm run build

ENV NODE_ENV=production

CMD ["npx", "next", "start", "-p", "3000", "-H", "0.0.0.0"]