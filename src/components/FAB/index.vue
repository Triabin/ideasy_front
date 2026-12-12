<!-- 悬浮导航栏（FAB，Floating Action Button）组件 -->
<template>
  <!-- Teleport 在外：固定每个按钮的槽位，显隐动画由各自组件内部完成 -->
  <Teleport to="body">
    <div ref="fabEl"
         class="absolute w-10 bottom-6 md:bottom-8 z-content flex flex-col items-center gap-3 pointer-events-none"
         :style="{ left: `${left}px` }">
      <!-- 返回首页：已在首页时不显示 -->
      <div class="size-8 transition-all duration-200"
           :class="isHovering ? 'visible translate-x-0 opacity-100' : 'invisible translate-x-4 opacity-0'"
           :style="{ transitionDelay: isHovering ? `${75 * 3}ms` : '0ms' }">
        <BackHome/>
      </div>
      <!-- 收藏状态切换：悬停时最后从右侧划入（从下往上依次出现） -->
      <div class="size-8 transition-all duration-200"
           :class="isHovering ? 'visible translate-x-0 opacity-100' : 'invisible translate-x-4 opacity-0'"
           :style="{ transitionDelay: isHovering ? `${75 * 2}ms` : '75ms' }">
        <ToggleFavorite/>
      </div>
      <!-- 反馈：悬停时第二个划入 -->
      <div class="size-8 transition-all duration-200"
           :class="isHovering ? 'visible translate-x-0 opacity-100' : 'invisible translate-x-4 opacity-0'"
           :style="{ transitionDelay: isHovering ? '75ms' : `${75 * 2}ms` }">
        <Feedback/>
      </div>
      <!-- 分享：悬停时最先划入 -->
      <div class="size-8 transition-all duration-200"
           :class="isHovering ? 'visible translate-x-0 opacity-100' : 'invisible translate-x-4 opacity-0'"
           :style="{ transitionDelay: isHovering ? '0ms' : `${75 * 3}ms` }">
        <Share/>
      </div>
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
import ToggleFavorite from './ToggleFavorite.vue';

let mainEl: HTMLElement | null;
let contentEl: HTMLElement | null;
let resizeObserver: ResizeObserver | null = null;
const left = ref(0);

// 悬浮按钮容器与悬停状态
const fabEl = ref<HTMLElement | null>(null);
const isHovering = ref(false);
// 悬停判定区域向外扩展，左右多留一些空间，便于鼠标接近时触发
const HOVER_EXPAND_X = 120;
const HOVER_EXPAND_Y = 48;
/** 容器不拦截指针事件，通过鼠标坐标判断悬停，隐藏按钮的区域不会阻挡下方内容点击 */
const updateHover = (event: MouseEvent) => {
  const rect = fabEl.value?.getBoundingClientRect();
  if (!rect) return;
  isHovering.value = event.clientX >= rect.left - HOVER_EXPAND_X
    && event.clientX <= rect.right + HOVER_EXPAND_X
    && event.clientY >= rect.top - HOVER_EXPAND_Y
    && event.clientY <= rect.bottom + HOVER_EXPAND_Y;
};
const resetHover = () => (isHovering.value = false);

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
  window.addEventListener('mousemove', updateHover, { passive: true });
  document.documentElement.addEventListener('mouseleave', resetHover);
});
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
  window.removeEventListener('mousemove', updateHover);
  document.documentElement.removeEventListener('mouseleave', resetHover);
});
</script>
