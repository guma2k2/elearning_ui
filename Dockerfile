FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
# Docker sets HOSTNAME to the container ID, and server.js would listen only on that name.
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
# The server writes its image and page cache to .next, so the node user must own the files.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
