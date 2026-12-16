FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3002
COPY src ./src
COPY data/offers.json ./data/offers.json
USER node
EXPOSE 3002
CMD ["node", "src/server.mjs"]
