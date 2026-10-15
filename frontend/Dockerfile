FROM node:22-alpine

WORKDIR /app

ARG INTERNAL_API_URL=http://back:8080
ENV INTERNAL_API_URL=${INTERNAL_API_URL}

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start", "--", "-H", "0.0.0.0"]