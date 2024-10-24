FROM node:16 AS build

WORKDIR /src

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

FROM nginx:alpine

COPY --from=build /src/build /usr/share/nginx/html

COPY default.conf /etc/nginx/conf.d/ 

# COPY --from=build-deps /usr/src/app/default.conf /etc/nginx/conf.d/ 

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
