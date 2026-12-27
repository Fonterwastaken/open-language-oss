FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY . .
RUN npm install --ignore-scripts && npm test
FROM node:22-bookworm-slim
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/apps/server ./apps/server
COPY --from=build /app/packages/platform ./packages/platform
COPY --from=build /app/scripts/platform-server.mjs ./scripts/platform-server.mjs
RUN mkdir var && chown node:node var
USER node
ENV HOST=0.0.0.0 PORT=4173 LOCAL_ONLY=1
EXPOSE 4173
CMD ["node","scripts/platform-server.mjs"]
