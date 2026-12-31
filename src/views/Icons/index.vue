<!-- 用于自动展示@/components/icons目录下的所有图标 -->
<template>
  <div class="w-full flex flex-col gap-4 p-4">
    <!-- 页面说明 -->
    <div class="flex flex-col items-center gap-1 text-center">
      <h1 class="text-3xl mt-2">自制图标一览</h1>
      <p class="text-sm text-base-content/70">
        自动收录
        <code class="rounded bg-base-200 px-1 py-0.5 font-mono text-[0.85em]">@/components/icons</code>
        目录下全部 <b class="text-primary">{{ icons.length }}</b> 个图标；鼠标悬浮图标可复制引用路径或大驼峰组件标签。
      </p>
    </div>

    <!-- 图标网格：在 icons 目录新增 .vue 图标后会自动出现，无需修改本组件 -->
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
      <div
        v-for="item in icons"
        :key="item.name"
        class="group relative flex flex-col items-center justify-center gap-2 rounded-xl border border-base-300 bg-base-200/60 p-4
               outline-none transition-colors duration-200 hover:border-primary focus-visible:border-primary"
        tabindex="0"
        :title="item.name"
        @click="onCardClick(item.name)"
      >
        <component :is="item.component" class="size-9"/>
        <span class="w-full truncate text-center font-mono text-xs text-base-content/60">{{ item.name }}</span>

        <!-- 悬浮操作层：桌面端 hover / 键盘聚焦显示；触屏（无 hover）点击卡片切换显示 -->
        <div
          class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1.5 rounded-xl bg-base-100/90 p-2 backdrop-blur-sm
                 opacity-0 pointer-events-none transition-opacity duration-200
                 group-hover:opacity-100 group-focus-within:opacity-100
                 group-hover:pointer-events-auto group-focus-within:pointer-events-auto"
          :class="{ 'opacity-100 pointer-events-auto': activeName === item.name }"
          @click.stop
        >
          <CopyBtn
            class="w-full"
            :value="item.importPath"
            label="引用路径"
            title="复制引用路径（@/components/icons/xxx.vue）"
            popup-toast="on"
          />
          <CopyBtn
            class="w-full"
            :value="item.tag"
            label="组件标签"
            :title="`复制大驼峰组件标签：${item.tag}`"
            popup-toast="on"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { computed, ref } from 'vue';
import type { Component } from 'vue';
import CopyBtn from '@/components/CopyBtn';

/**
 * 自动收集 src/components/icons 下的所有图标组件。
 * Vite 在开发/构建时扫描目录，新增 .vue 图标文件会自动纳入，无需修改本组件代码。
 */
const iconModules = import.meta.glob('../../components/icons/*.vue', { eager: true });

interface IconItem {
  /** 大驼峰组件名（即组件标签名） */
  name: string;
  /** 组件引用路径（项目内 @ 别名形式） */
  importPath: string;
  /** 可直接粘贴到模板中的组件标签 */
  tag: string;
  /** 图标组件 */
  component: Component;
}

/**
 * 将文件名统一转换为大驼峰（PascalCase），
 * 兼容 kebab-case / snake_case / camelCase 等命名（现有文件名本身即大驼峰）
 */
function toPascalCase(fileName: string): string {
  return fileName
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map(segment => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join('');
}

const icons = computed<IconItem[]>(() =>
  Object.entries(iconModules)
    .map(([filePath, module]) => {
      const fileName = filePath.split('/').pop()?.replace(/\.vue$/, '') ?? '';
      const name = toPascalCase(fileName);
      return {
        name,
        importPath: `@/components/icons/${fileName}.vue`,
        tag: `<${name} />`,
        component: (module as { default: Component }).default,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name))
);

/** 触屏设备点击卡片时展开的操作项（桌面端走 hover，不需要该状态） */
const activeName = ref<string | null>(null);
const onCardClick = (name: string): void => {
  if (window.matchMedia('(pointer: coarse)').matches) {
    activeName.value = activeName.value === name ? null : name;
  }
};
</script>
