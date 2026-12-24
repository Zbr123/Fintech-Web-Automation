FROM mcr.microsoft.com/playwright:v1.66.1-noble

ENV CI=true \
    NODE_ENV=development \
    BASE_URL=https://www.bluecoinsapp.com

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

CMD ["npm", "run", "test:ci"]
