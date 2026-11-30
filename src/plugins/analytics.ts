import { type App } from 'vue';
import { type RouteLocationNormalizedGeneric } from 'vue-router';

/**
 * 运行时配置：由 public/env.js 注入（Docker 部署时容器启动脚本会根据
 * BAIDU_TONGJI_ID / CLARITY_PROJECT_ID 环境变量重新生成该文件）。
 * 运行时值非空则优先生效，否则回退到构建期的 VITE_ 环境变量（如 Vercel 部署）。
 */
const runtimeEnv = window.__APP_ENV__ ?? {};
// 百度统计站点ID
const BAIDU_TONGJI_ID = runtimeEnv.BAIDU_TONGJI_ID || import.meta.env.VITE_BAIDU_TONGJI_ID;
// 微软Clarity项目ID
const CLARITY_PROJECT_ID = runtimeEnv.CLARITY_PROJECT_ID || import.meta.env.VITE_CLARITY_PROJECT_ID;
/** Clarity 异步队列函数类型：官方脚本加载完成前，调用先缓存在 q 中，加载后由其回放 */
type ClarityQueueFn = ((...args: any[]) => void) & { q?: unknown[][] };
export default {
  install(_: App) {
    // 1、PROD 排除 pnpm dev；域名白名单排除本地 pnpm preview（它也是生产构建）
    if (!import.meta.env.PROD) return;
    // 2、注入百度统计脚本（未配置站点ID则不开启）
    if (BAIDU_TONGJI_ID) {
      window._hmt = window._hmt || [];
      const hm = document.createElement('script');
      hm.src = `https://hm.baidu.com/hm.js?${BAIDU_TONGJI_ID}`;
      document.head.appendChild(hm);
    }
    // 3、注入微软Clarity脚本（未配置项目ID则不开启）
    if (CLARITY_PROJECT_ID) {
      const queue: unknown[][] = [];
      const clarity = ((...args: any[]) => queue.push(args)) as ClarityQueueFn;
      clarity.q = queue;
      window.clarity = clarity;
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
      document.head.appendChild(script);
    }
  }
}

/**
 * 如果符合条件，向百度统计和微软Clarity报告页面访问信息
 * @param to {RouteLocationNormalizedGeneric} 目标路由信息
 */
export const setupRouteAnalytics = (to: RouteLocationNormalizedGeneric) => {
  if (!import.meta.env.PROD) return;
  // 1 百度统计：手动推送页面路径
  if (typeof window !== 'undefined' && BAIDU_TONGJI_ID && window._hmt) {
    window._hmt?.push(['_trackPageview', to.fullPath || '']);
  }
  // 2 微软 Clarity：Clarity 通常会自动监听 history.pushState，但为了保险起见，或者如果需要传递自定义数据，可以手动触发
  if (typeof window !== 'undefined' && CLARITY_PROJECT_ID && window.clarity) {
    // 可选：给 Clarity 传递当前路由的名称或元数据，方便在后台筛选
    window.clarity('set', 'page_route', to.name?.toString() || to.path || '');
  }
}
