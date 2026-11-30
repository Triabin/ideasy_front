// 运行时分析配置（默认值：全部关闭）。
// - 本地开发 / Vercel 等静态部署：保持此文件默认内容即可，
//   analytics 插件会回退使用构建期的 VITE_BAIDU_TONGJI_ID / VITE_CLARITY_PROJECT_ID；
// - Docker 部署：容器启动脚本（docker/15-inject-analytics-env.sh）会根据
//   环境变量 BAIDU_TONGJI_ID / CLARITY_PROJECT_ID 重新生成本文件，实现运行时开启统计。
window.__APP_ENV__ = {
  BAIDU_TONGJI_ID: "",
  CLARITY_PROJECT_ID: ""
};
