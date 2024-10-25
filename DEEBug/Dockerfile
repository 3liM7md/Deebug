FROM node:22 as build

WORKDIR /usr/src/app/frontend

COPY package.json ./
COPY public ./public
COPY src ./src

RUN npm install
RUN npm run build

FROM nginx:alpine

COPY --from=build /usr/src/app/frontend/build /usr/share/nginx/html

COPY default.conf /etc/nginx/conf.d/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]