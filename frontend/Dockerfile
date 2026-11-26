# syntax=docker/dockerfile:1

FROM node:22-slim AS deps

WORKDIR /app

COPY --link package.json package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=false \
    npm ci

FROM deps AS dev

COPY --link . .
RUN chown -R node:node /app

USER node

ENV NG_CLI_ANALYTICS=false

EXPOSE 4200

CMD ["npx", "ng", "serve", "--host", "0.0.0.0", "--port", "4200", "--poll", "2000"]

FROM deps AS build

COPY --link . .
RUN npx ng build

FROM nginx:1.27.5-alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html

EXPOSE 80
