import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';
import tailwindcss from '@tailwindcss/vite';

// 当前执行node命令时文件夹的地址（工作目录）
const root: string = process.cwd();
// 路径拼接函数，简化代码
const pathResolve = (path: string): string => resolve(root, path);

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],

  resolve: {
    alias: [
      /** 设置@指向src目录 */
      { find: '@', replacement: pathResolve('src') }
    ],
    extensions: ['.vue', '.css', '.mjs', '.js', '.ts', '.jsx', '.tsx', '.json'],
  },

  server: {
    host: '0.0.0.0',
    port: 3000,
  },

  build: {
    /**
     * OpenCC 简→繁词库是体积约 1.1 MB 的静态字典数据，本身无法再拆分，
     * 且已改为按需动态加载（不进入首屏），因此把告警阈值放宽到词库体积之上，
     * 其余业务代码仍按默认 500 kB 标准约束
     */
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            /** 框架与状态管理拆为独立 chunk，便于长期缓存并缩小主包体积 */
            {
              name: 'vue-vendor',
              test: /[\\/]node_modules[\\/](?:vue|@vue|vue-router|pinia|pinia-plugin-persistedstate)[\\/]/,
              priority: 2
            }
          ]
        }
      }
    }
  }
});
