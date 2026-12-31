<!-- 用于自动展示@/components/icons目录下的所有图标 -->
<template>
  <div class="w-full flex flex-col gap-4 p-4">
    <!-- 页面说明 -->
    <div class="flex flex-col items-center gap-1 text-center">
      <h1 class="text-3xl mt-2">自制图标一览</h1>
      <p class="text-sm text-base-content/70">
        自动收录
        <code class="rounded bg-base-200 px-1 py-0.5 font-mono text-[0.85em]">@/components/icons</code>
        目录下全部 <b class="text-primary">{{ icons.length }}</b> 个图标；鼠标悬浮图标可复制引用路径或组件标签（标签名直接使用文件名）。
      </p>
    </div>

    <!-- 图标网格：在 icons 目录新增 .vue 图标后会自动出现，无需修改本组件 -->
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
      <div
        v-for="item in icons"
        :key="item.name"
        class="icon-cell relative flex flex-col items-center justify-center gap-2 rounded-xl border border-base-300 bg-base-200/60 p-4
               outline-none transition-colors duration-200 hover:border-primary focus-visible:border-primary"
        tabindex="0"
        :title="item.name"
      >
        <component :is="item.component" class="size-9"/>
        <span class="w-full truncate text-center font-mono text-xs text-base-content/60">{{ item.name }}</span>

        <!-- 悬浮操作层：左右平分并充满整个卡片，左侧复制引用路径，右侧复制组件标签（参考分享弹窗） -->
        <div class="split-actions absolute inset-0 z-10 grid grid-cols-2 divide-x divide-base-300 overflow-hidden
                    rounded-xl bg-base-100/95 backdrop-blur-sm">
          <button
            type="button"
            class="flex cursor-pointer flex-col items-center justify-center gap-1.5 transition-colors hover:bg-base-200"
            :title="`复制引用路径：${item.importPath}`"
            @click="copyValue(item.importPath, `${item.name}:path`)"
          >
            <Copied v-if="copiedKey === `${item.name}:path`" class="size-5 fill-success"/>
            <Copy v-else class="size-5 opacity-70"/>
            <span class="text-[11px]">{{ copiedKey === `${item.name}:path` ? '已复制' : '引用路径' }}</span>
          </button>
          <button
            type="button"
            class="flex cursor-pointer flex-col items-center justify-center gap-1.5 transition-colors hover:bg-base-200"
            :title="`复制大驼峰组件标签：${item.tag}`"
            @click="copyValue(item.tag, `${item.name}:tag`)"
          >
            <Copied v-if="copiedKey === `${item.name}:tag`" class="size-5 fill-success"/>
            <Copy v-else class="size-5 opacity-70"/>
            <span class="text-[11px]">{{ copiedKey === `${item.name}:tag` ? '已复制' : '组件标签' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import Copy from '@/components/icons/Copy.vue';
import Copied from '@/components/icons/Copied.vue';
import { computed, onBeforeUnmount, ref, type Component } from 'vue';
import { copyText, popupToast } from '@/common/utils';

/**
 * 自动收集 src/components/icons 下的所有图标组件。
 * Vite 在开发/构建时扫描目录，新增 .vue 图标文件会自动纳入，无需修改本组件代码。
 */
const iconModules = import.meta.glob('../../components/icons/*.vue', { eager: true });

interface IconItem {
  /** 卡片展示名（直接使用文件名，不含扩展名） */
  name: string;
  /** 组件引用路径（项目内 @ 别名形式） */
  importPath: string;
  /** 可直接粘贴到模板中的组件标签（直接使用文件名，不做驼峰转换） */
  tag: string;
  /** 图标组件 */
  component: Component;
}

const icons = computed<IconItem[]>(() =>
  Object.entries(iconModules)
    .map(([filePath, module]) => {
      const fileName = filePath.split('/').pop()?.replace(/\.vue$/, '') ?? '';
      return {
        name: fileName,
        importPath: `@/components/icons/${fileName}.vue`,
        tag: `<${fileName} />`,
        component: (module as { default: Component }).default,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name))
);

/** 当前已复制的操作（key 为「组件名:path|tag」），用于按钮内图标反馈 */
const copiedKey = ref('');
let copyTimer: ReturnType<typeof setTimeout> | null = null;

/** 复制并在对应半区给出图标与 toast 反馈 */
const copyValue = async (text: string, key: string): Promise<void> => {
  if (!text) return;
  try {
    await copyText(text);
    copiedKey.value = key;
    popupToast(`已复制 ${text}`, { type: 'success', duration: 1500 });
    copyTimer && clearTimeout(copyTimer);
    copyTimer = setTimeout(() => (copiedKey.value = ''), 1500);
  } catch (e) {
    popupToast(e instanceof Error ? e.message : '复制失败', { type: 'error', duration: 2500 });
  }
};
onBeforeUnmount(() => copyTimer && clearTimeout(copyTimer));
</script>
<style lang="css" scoped>
/* 悬浮操作层：默认隐藏；鼠标悬浮或键盘聚焦卡片时，左右两半充满整个卡片 */
.split-actions {
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s;
}
@media (hover: hover) {
  .icon-cell:hover .split-actions,
  .icon-cell:focus-within .split-actions {
    opacity: 1;
    pointer-events: auto;
  }
}
/* 触屏设备没有 hover，直接展示左右两个操作 */
@media (hover: none) {
  .split-actions {
    opacity: 1;
    pointer-events: auto;
  }
}
</style>
