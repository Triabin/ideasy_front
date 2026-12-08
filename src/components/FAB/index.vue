<!-- 悬浮导航栏（FAB，Floating Action Button）组件 -->
<template>
  <!-- Teleport 在外：固定每个按钮的槽位，显隐动画由各自组件内部完成 -->
  <Teleport to="body">
    <div class="absolute w-10 bottom-4 md:bottom-6 z-content flex flex-col items-center gap-4 pointer-events-none" :style="{ left: `${left}px` }">
      <!-- 返回首页：已在首页时不显示 -->
      <div class="size-8"><BackHome/></div>
      <!-- 反馈 -->
      <div class="size-8"><Feedback/></div>
      <!-- 分享 -->
      <div class="size-8"><Share/></div>
      <!-- 回到顶部 -->
      <div class="size-8"><BackTop :threshold="300"/></div>
    </div>
  </Teleport>
</template>
<script lang="ts" setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import BackHome from './BackHome.vue';
import Feedback from './Feedback.vue';
import Share from './Share.vue';
import BackTop from './BackTop.vue';

let mainEl: HTMLElement | null;
let contentEl: HTMLElement | null;
let resizeObserver: ResizeObserver | null = null;
const left = ref(0);

// 悬浮按钮区域宽度
const FAB_WIDTH = 40;
/** 依据内容区右侧留白计算按钮区left，留白区域放得下就贴内容区右缘外侧，放不下整体移入内侧 */
const calcLeft = () => {
  const mainRect = mainEl?.getBoundingClientRect();
  const contentRect = contentEl?.getBoundingClientRect();
  if (!mainRect || !contentRect) return;
  left.value = contentRect.right;
  const blankSpaceWidth = mainRect.right - contentRect.right;
  // 留白区域宽度不足时悬浮到内测，右边距设置为20px
  if (blankSpaceWidth < FAB_WIDTH) left.value = contentRect.right - FAB_WIDTH - 20;
};
onMounted(() => {
  mainEl = document.getElementById('main');
  contentEl = document.getElementById('main-content');
  resizeObserver = new ResizeObserver(calcLeft);
  mainEl && resizeObserver.observe(mainEl);
});
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
});
</script>
