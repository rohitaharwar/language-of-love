FROM node:24-alpine AS build
WORKDIR /app
COPY package.json build.js ./
COPY src ./src
COPY test ./test
ARG AUTOPLAY=true
ARG PIXEL_RATIO=2
RUN node --test && node build.js
FROM nginx:alpine
COPY --from=build /app/dist/ /usr/share/nginx/html/
EXPOSE 80
