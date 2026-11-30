#!/bin/sh
# 官方 nginx 镜像启动时（/docker-entrypoint.d 钩子）自动执行：
# 读取环境变量 BAIDU_TONGJI_ID / CLARITY_PROJECT_ID，生成运行时配置 env.js。
# 前端 analytics 插件优先使用这里的值（替代构建期的 VITE_ 环境变量），
# 未传入对应变量则该统计保持关闭。
set -eu

ENV_JS=/usr/share/nginx/html/env.js

# 站点/项目 ID 均为字母数字，过滤其他字符防止破坏 JS 字符串
BAIDU_ID=$(printf '%s' "${BAIDU_TONGJI_ID:-}" | tr -cd '[:alnum:]')
CLARITY_ID=$(printf '%s' "${CLARITY_PROJECT_ID:-}" | tr -cd '[:alnum:]')

cat > "$ENV_JS" <<EOF
window.__APP_ENV__ = {
  BAIDU_TONGJI_ID: "${BAIDU_ID}",
  CLARITY_PROJECT_ID: "${CLARITY_ID}"
};
EOF

if [ -n "$BAIDU_ID" ]; then
    echo "[entrypoint] 百度统计：已开启"
else
    echo "[entrypoint] 百度统计：未传入 BAIDU_TONGJI_ID，不开启"
fi

if [ -n "$CLARITY_ID" ]; then
    echo "[entrypoint] 微软 Clarity：已开启"
else
    echo "[entrypoint] 微软 Clarity：未传入 CLARITY_PROJECT_ID，不开启"
fi
