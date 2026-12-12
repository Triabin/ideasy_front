<!-- 悬浮按钮触屏端组件 -->
<template>
  <!-- Teleport 在外：固定每个按钮的槽位，显隐动画由各自组件内部完成 -->
  <Teleport to="body">
    <div ref="fabEl"
         class="absolute w-10 z-content flex flex-col items-center gap-2 pointer-events-none"
         :style="{ left: `${left}px`, bottom: `calc(1.25rem + env(safe-area-inset-bottom))` }">
      <!-- 返回首页：始终显示 -->
      <div class="size-8"><BackHome/></div>
      <!-- 更多操作：点击省略号展开，收起时高度为0不占位 -->
      <div class="grid w-full transition-[grid-template-rows] duration-200 ease-out"
           :style="{ gridTemplateRows: expanded ? '1fr' : '0fr' }"
           :aria-hidden="!expanded">
        <div class="min-h-0 overflow-hidden flex flex-col items-center gap-3">
          <!-- 收藏状态切换：仅在工具页显示 -->
          <div class="size-8"><ToggleFavorite/></div>
          <!-- 反馈 -->
          <div class="size-8"><Feedback/></div>
          <!-- 分享 -->
          <div class="size-8"><Share/></div>
        </div>
      </div>
      <!-- 更多操作开关 -->
      <div class="size-8">
        <button type="button"
                class="fab-btn w-full h-full cursor-pointer select-none"
                :title="expanded ? '收起更多操作' : '更多操作'"
                :aria-expanded="expanded"
                aria-label="更多操作"
                @click.stop="() => expanded = !expanded">
          <AppExpended v-if="expanded" class="fill-primary"/>
          <Apps v-else/>
        </button>
      </div>
      <!-- 回到顶部：始终显示 -->
      <div class="size-8"><BackTop :threshold="300"/></div>
    </div>
  </Teleport>
</template>
<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import AppExpended from '@/components/icons/AppExpended.vue';
import Apps from '@/components/icons/Apps.vue';
import ToggleFavorite from './ToggleFavorite.vue';
import BackHome from './BackHome.vue';
import Feedback from './Feedback.vue';
import BackTop from './BackTop.vue';
import Share from './Share.vue';

let mainEl: HTMLElement | null = null;
let resizeObserver: ResizeObserver | null = null;
const left = ref(0);

/** 更多操作是否展开 */
const expanded = ref(false);
/** 点击页面其他位置时收起 */
const collapse = () => expanded.value = false;

// 悬浮按钮区域宽度
const FAB_WIDTH = 40;
// 与主区域右缘的间距
const RIGHT_GAP = 12;
/**
 * 触屏设备没有右侧留白，按钮直接贴主区域右缘内侧
 *（桌面端由 FABDesktop 依据留白宽度决定内/外侧位置）
 */
const calcLeft = () => {
  const mainRect = mainEl?.getBoundingClientRect();
  if (!mainRect) return;
  left.value = mainRect.right - FAB_WIDTH - RIGHT_GAP;
};
onMounted(() => {
  mainEl = document.getElementById('main');
  resizeObserver = new ResizeObserver(calcLeft);
  mainEl && resizeObserver.observe(mainEl);
  // 横竖屏切换时主区域宽度变化不一定触发 ResizeObserver，这里再兜底监听
  window.addEventListener('resize', calcLeft);
  document.addEventListener('click', collapse);
  calcLeft();
});
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
  window.removeEventListener('resize', calcLeft);
  document.removeEventListener('click', collapse);
});
</script>
<style lang="css" scoped>
@import './fab.css';
</style>
