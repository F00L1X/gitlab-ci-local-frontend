FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app

ARG GCL_VERSION=4.70.1
RUN apt-get update && apt-get install -y curl git rsync && \
    curl -fsSL "https://github.com/firecow/gitlab-ci-local/releases/download/${GCL_VERSION}/gitlab-ci-local-linux-amd64.tar.gz" \
      -o /tmp/gitlab-ci-local.tar.gz && \
    tar -xzf /tmp/gitlab-ci-local.tar.gz -C /usr/local/bin/ && \
    chmod +x /usr/local/bin/gitlab-ci-local && \
    rm /tmp/gitlab-ci-local.tar.gz && \
    curl -fsSL https://download.docker.com/linux/static/stable/x86_64/docker-27.5.1.tgz \
      -o /tmp/docker.tgz && \
    tar -xzf /tmp/docker.tgz --strip-components=1 -C /usr/local/bin/ docker/docker && \
    rm /tmp/docker.tgz && \
    apt-get purge -y curl && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./

EXPOSE 3001
CMD ["node", "dist/index.js"]
