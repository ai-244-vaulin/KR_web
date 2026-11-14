FROM node:latest AS build
WORKDIR /app

COPY . .
RUN npm install

# They are seted in docker-compose file.
ARG REACT_APP_BACKEND_CONTAINTER_NAME
ARG REACT_APP_BACKEND_CONTAINER_PORT

ENV REACT_APP_BACKEND_CONTAINTER_NAME=$REACT_APP_BACKEND_CONTAINTER_NAME
ENV REACT_APP_BACKEND_CONTAINER_PORT=$REACT_APP_BACKEND_CONTAINER_PORT

RUN npm run build

FROM nginx:latest
RUN mkdir -p /usr/share/nginx/html
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]