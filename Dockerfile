FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
RUN mkdir -p data && chown node:node data
ENV NODE_ENV=production
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
