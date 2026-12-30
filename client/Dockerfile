FROM node:22-alpine AS build
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install --package-lock-only --ignore-scripts
RUN npm ci
COPY . .
ARG VITE_API_URL
RUN test -n "$VITE_API_URL" && npm run build

FROM caddy:2-alpine
COPY --from=build /usr/src/app/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
EXPOSE 80
