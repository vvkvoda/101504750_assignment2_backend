FROM node:14

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .

RUN mkdir -p src/uploads

EXPOSE 5000

CMD ["npm", "run", "dev"]