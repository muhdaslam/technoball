# 1 · build the React app
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY client ./client
RUN npm run build

# 2 · run: the server has no runtime dependencies (node:sqlite is built in)
FROM node:24-alpine
WORKDIR /app
COPY package.json ./
COPY server ./server
COPY --from=build /app/dist ./dist
ENV NODE_ENV=production PORT=3000 DATA_DIR=/data
EXPOSE 3000
CMD ["node", "server/server.js"]
