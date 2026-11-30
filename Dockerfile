# syntax=docker/dockerfile:1

########## 构建阶段：编译出纯静态文件 ##########
FROM node:24-alpine AS build
WORKDIR /app

# 与本地开发保持一致，使用 pnpm 安装依赖（lockfileVersion 9.0）
RUN npm i -g pnpm@latest

# 先拷贝依赖清单，充分利用 Docker 层缓存（源码变动不会重新 install）
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# 拷贝源码并构建。
# 注意：百度统计 / 微软 Clarity 的 ID 无需在构建期注入，
# 容器启动时会根据环境变量运行时生成 env.js（见 docker/15-inject-analytics-env.sh）
COPY . .
RUN pnpm build

########## 运行阶段：nginx 托管静态文件 ##########
FROM nginx:stable-alpine

# 默认监听端口，docker run -e PORT=xxxx 可覆盖
# （官方镜像启动时用 envsubst 将 ${PORT} 渲染进 nginx 配置模板）
ENV PORT=3000

# nginx 站点配置模板 -> 启动时渲染为 /etc/nginx/conf.d/default.conf
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template

# 启动钩子：官方 nginx 镜像会按文件名顺序执行 /docker-entrypoint.d/*.sh，
# 该脚本根据 BAIDU_TONGJI_ID / CLARITY_PROJECT_ID 生成运行时配置 env.js。
# sed 去除 CRLF，避免 Windows 下检出的换行符导致 sh 无法解析
COPY docker/15-inject-analytics-env.sh /docker-entrypoint.d/15-inject-analytics-env.sh
RUN sed -i 's/\r$//' /docker-entrypoint.d/15-inject-analytics-env.sh \
    && chmod +x /docker-entrypoint.d/15-inject-analytics-env.sh

# 构建产物
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 3000
