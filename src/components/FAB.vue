<!-- 悬浮导航栏（FAB，Floating Action Button）组件 -->
<template>
  <!-- Teleport 在外、Transition 在内：Transition 的直接子级必须是真实元素才能应用进出场过渡类 -->
  <Teleport to="body">
    <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="opacity-0 translate-y-3"
        leave-active-class="transition duration-200 ease-in"
        leave-to-class="opacity-0 translate-y-3"
    >
      <div v-if="showFab"
           class="absolute w-10 bottom-4 md:bottom-6 z-content flex flex-col gap-4"
           :style="{ left: `${left}px` }"
      >
        <!-- 返回首页：已在首页时不显示 -->
        <div v-if="!isHome" title="返回首页" class="fab-btn" @click="goHome"><Home/></div>
        <!-- 回到顶部 -->
        <div title="回到顶部" class="fab-btn" @click="backToTop"><BackTop/></div>
      </div>
    </Transition>
  </Teleport>
</template>

<script lang="ts" setup>
import { onMounted, onBeforeUnmount, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Home from '@/components/icons/Home.vue';
import BackTop from '@/components/icons/BackTop.vue';

const props = withDefaults(defineProps<{
  /** 向下滑动显示悬浮按钮的阈值 */
  threshold: number
}>(), { threshold: 300 });
let mainEl: HTMLElement | null;
let contentEl: HTMLElement | null;
let resizeObserver: ResizeObserver | null = null;
const left = ref(0);
const showFab = ref(false);

/* ---------------- 返回首页 ---------------- */
const route = useRoute();
const router = useRouter();
/** 是否已在首页：首页上不显示"返回首页"按钮（根路径 / 会被路由重定向到 /home） */
const isHome = computed(() => route.path === '/home');
/** 返回首页（程序化导航会触发 scrollRestoration 将内容区滚回顶部） */
const goHome = () => router.push('/home');

/** 平滑滚回顶部（滚动过程中 scroll 事件会照常触发，按钮组随之自动隐藏） */
const backToTop = () => (contentEl ?? document.getElementById('main-content'))?.scrollTo({ top: 0, behavior: 'smooth' });

// 悬浮按钮区域宽度
const FAB_WIDTH = 40;
const predicateShowFab = () => showFab.value = (contentEl?.scrollTop ?? 0) > props.threshold;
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
  contentEl?.addEventListener('scroll', predicateShowFab, { passive: true });
  resizeObserver = new ResizeObserver(calcLeft);
  mainEl && resizeObserver.observe(mainEl);
});
onBeforeUnmount(() => {
  contentEl?.removeEventListener('scroll', predicateShowFab);
  resizeObserver?.disconnect();
  resizeObserver = null;
});
</script>
<style lang="css" scoped>
.fab-btn {
  cursor: pointer;
  /* 动画过渡 */
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  /* 防止文字选中 */
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  /* 布局（方便放图标） */
  display: flex;
  align-items: center;
  justify-content: center;
}
.fab-btn:hover {
  transform: translateY(-1px) scale(1.05);
}
.fab-btn:active {
  transform: translateY(1px) scale(0.98);   /* 按压缩小 */
  transition: transform 0.05s; /* 按下时更快响应 */
}
</style>
