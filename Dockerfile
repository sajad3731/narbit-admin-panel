# ── Stage 1: Builder ────────────────────────────────────────────────────────
FROM docker.io/node:22-alpine AS builder

WORKDIR /app

# Build-time env vars (baked into the Vite bundle)
ARG VITE_SERVER_URL
ARG VITE_KEYCLOAK_URL
ARG VITE_KEYCLOAK_REALM
ARG VITE_KEYCLOAK_CLIENT_ID
ARG VITE_REDIRECT_URI
ARG VITE_USER_PANEL_ORIGIN
ARG NODE_OPTIONS=--max-old-space-size=2048

ENV VITE_SERVER_URL=$VITE_SERVER_URL \
    VITE_KEYCLOAK_URL=$VITE_KEYCLOAK_URL \
    VITE_KEYCLOAK_REALM=$VITE_KEYCLOAK_REALM \
    VITE_KEYCLOAK_CLIENT_ID=$VITE_KEYCLOAK_CLIENT_ID \
    VITE_REDIRECT_URI=$VITE_REDIRECT_URI \
    VITE_USER_PANEL_ORIGIN=$VITE_USER_PANEL_ORIGIN \
    NODE_OPTIONS=$NODE_OPTIONS

# Install dependencies with a locked lockfile for reproducible builds
COPY package.json yarn.lock ./

# `yarn cache clean` runs in the same layer on purpose: yarn 1 downloads every
# optional platform binary (all 15 @rolldown/binding-* packages, ~400MB) into
# the global cache even though only one is linked. Leaving them in the layer
# makes the image diff huge and is what the builder chokes on.
RUN yarn install --frozen-lockfile --network-timeout 600000 \
    && yarn cache clean

# Copy source and build
COPY . .

RUN yarn build

# ── Stage 2: Production (nginx) ──────────────────────────────────────────────
FROM docker.io/nginx:alpine AS production

# Remove the default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom nginx config, and the header snippet it includes. The snippet stays
# out of conf.d, whose *.conf files nginx loads on its own at the http level.
COPY nginx/nginx.conf /etc/nginx/conf.d/app.conf
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf

# Copy built static assets from builder
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
