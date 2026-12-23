FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-aiohttp && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY . .
RUN cd games/werewolf && npm install
RUN cd games/cheese && npm install && npm run build
RUN cd games/deadlast && npm install && npm run build
RUN cd games/setthi && npm install && npm run build
CMD ["node","server.js"]
