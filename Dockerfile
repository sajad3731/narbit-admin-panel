# ── Stage 1: Builder ────────────────────────────────────────────────────────
FROM docker.io/node:22-alpine AS builder

WORKDIR /app

# Build-time env vars (baked into the Vite bundle)
ARG VITE_SERVER_URL
ARG VITE_KEYCLOAK_URL
ARG VITE_KEYCLOAK_REALM
ARG VITE_KEYCLOAK_CLIENT_ID
ARG VITE_REDIRECT_URI

ENV VITE_SERVER_URL=$VITE_SERVER_URL \
    VITE_KEYCLOAK_URL=$VITE_KEYCLOAK_URL \
    VITE_KEYCLOAK_REALM=$VITE_KEYCLOAK_REALM \
    VITE_KEYCLOAK_CLIENT_ID=$VITE_KEYCLOAK_CLIENT_ID \
    VITE_REDIRECT_URI=$VITE_REDIRECT_URI

# Install dependencies with a locked lockfile for reproducible builds
COPY package.json yarn.lock .yarnrc ./

RUN yarn install --frozen-lockfile

# Copy source and build
COPY . .

ENV NODE_OPTIONS=--max-old-space-size=4096
RUN yarn build

# ── Stage 2: Production (nginx) ──────────────────────────────────────────────
FROM docker.io/nginx:alpine AS production

# Remove the default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom nginx config
COPY nginx/nginx.conf /etc/nginx/conf.d/app.conf

# Copy built static assets from builder
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
