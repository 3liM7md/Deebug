FROM node:22 AS build

WORKDIR /usr/src/app/frontend

COPY package.json /src /public ./

COPY --from=build /src/build /usr/share/nginx/html

COPY default.conf /etc/nginx/conf.d/ 

RUN npm install

RUN npm run build

FROM nginx:alpine

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
