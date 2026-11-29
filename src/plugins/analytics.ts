import { type App } from 'vue';
import { type RouteLocationNormalizedGeneric } from 'vue-router';

/** Clarity 异步队列函数类型：官方脚本加载完成前，调用先缓存在 q 中，加载后由其回放 */
type ClarityQueueFn = ((...args: any[]) => void) & { q?: unknown[][] };
export default {
  install(_: App) {
    // 1、PROD 排除 pnpm dev；域名白名单排除本地 pnpm preview（它也是生产构建）
    if (!import.meta.env.PROD) return;
    // 2、注入百度统计脚本
    const baiduTj = () => {
      const id = import.meta.env.VITE_BAIDU_TONGJI_ID;
      if (!id) return;
      window._hmt = window._hmt || [];
      const hm = document.createElement('script');
      hm.src = `https://hm.baidu.com/hm.js?${id}`;
      document.head.appendChild(hm);
    };
    baiduTj();
    // 3、注入微软Clarity脚本
    const clarityAnalytic = () => {
      const id = import.meta.env.VITE_CLARITY_PROJECT_ID;
      if (!id) return;
      const queue: unknown[][] = [];
      const clarity = ((...args: any[]) => queue.push(args)) as ClarityQueueFn;
      clarity.q = queue;
      window.clarity = clarity;
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.clarity.ms/tag/${id}`;
      document.head.appendChild(script);
    };
    clarityAnalytic();
  }
}

/**
 * 如果符合条件，向百度统计和微软Clarity报告页面访问信息
 * @param to {RouteLocationNormalizedGeneric} 目标路由信息
 */
export const setupRouteAnalytics = (to: RouteLocationNormalizedGeneric) => {
  if (!import.meta.env.PROD) return;
  // 1 百度统计：手动推送页面路径
  if (typeof window !== 'undefined' && import.meta.env.VITE_BAIDU_TONGJI_ID && window._hmt) {
    window._hmt?.push(['_trackPageview', to.fullPath || '']);
  }
  // 2 微软 Clarity：Clarity 通常会自动监听 history.pushState，但为了保险起见，或者如果需要传递自定义数据，可以手动触发
  if (typeof window !== 'undefined' && import.meta.env.VITE_CLARITY_PROJECT_ID && window.clarity) {
    // 可选：给 Clarity 传递当前路由的名称或元数据，方便在后台筛选
    window.clarity('set', 'page_route', to.name?.toString() || to.path || '');
  }
}
