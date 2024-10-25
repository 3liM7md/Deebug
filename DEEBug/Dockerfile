FROM node:20

WORKDIR /usr/src/app/frontend

COPY package.json ./
COPY package-lock.json ./
RUN npm install


COPY public ./public
COPY src ./src
COPY tailwind.config.js .

EXPOSE 3000

RUN npm run build

CMD ["npm", "start"]



