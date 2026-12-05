<!-- 移动端抽屉组件 -->
<template>
  <!--
    移动端抽屉：收纳博客、GitHub 外链入口与完整的主题设定。
    层级用原生工具类 z-1200（≈ .z-overlay）而非语义类：daisyUI 组件样式位于
    utilities 层内嵌的 daisyUI 子层，会覆盖 components 层中的 .z-* 语义类
    （.drawer-side 自带 z-index:10，低于页面里 z-sticky/z-overlay 元素），
    只有 utilities 层的直接工具类能稳定压过它。
  -->
  <div class="drawer-side z-overlay">
    <label for="nav-drawer" aria-label="关闭菜单" class="drawer-overlay"></label>
    <aside class="flex flex-col w-72 max-w-[85vw] min-h-full bg-base-200 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <!-- 主题设定：复用桌面端同一组件，其下拉面板 Teleport 到 body，不会被抽屉裁剪 -->
      <div class="divider text-xs opacity-60">主题设定</div>
      <div class="flex justify-center">
        <ThemeController/>
      </div>
      <!-- 外链菜单 -->
      <div class="divider text-xs opacity-60">外链菜单</div>
      <ul class="menu rounded-box mt-2">
        <li>
          <a title="我的博客" @click="openDrawerLink('https://spirit.triabin.cn')">
            <img src="https://spirit.triabin.cn/icons/favicon.png" alt="spirit-favicon" class="size-5"/>
            灵犀Spirit（博客）
          </a>
        </li>
        <li>
          <a title="访问GitHub仓库" @click="openDrawerLink('https://github.com/Triabin/ideasy_front')">
            <GitHub class="size-4.5"/>
            GitHub 仓库
          </a>
        </li>
      </ul>
    </aside>
  </div>
</template>
<script lang="ts" setup>
import ThemeController from '@/components/ThemeController';
import GitHub from '@/components/icons/GitHub.vue';

const emits = defineEmits<{ (e: 'openDrawerLink', url: string): void }>();
const openDrawerLink = (url: string): void => emits('openDrawerLink', url);
</script>
