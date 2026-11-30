FROM node:lts-alpine

RUN mkdir -p /app

WORKDIR /app

COPY chess-frontend/package*.json ./

RUN npm install

COPY ./chess-frontend .

EXPOSE 8080

CMD npm run dev