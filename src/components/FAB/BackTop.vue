<!-- 回到顶部悬浮按钮组件 -->
<template>
  <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150 ease-in"
      leave-to-class="opacity-0"
  >
    <div v-if="isVisible"
        title="回到顶部"
        class="fab-btn size-8 cursor-pointer select-none"
        @click="backToTop">
      <BackTop class="size-4"/>
      <span class="text-xs">顶部</span>
    </div>
  </Transition>
</template>
<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import BackTop from '@/components/icons/BackTop.vue';

const props = withDefaults(defineProps<{ /** 向下滑动显示悬浮按钮的阈值 */ threshold: number }>(), { threshold: 300 });
// 按钮是否显示
const isVisible = ref(false);
// 主体页面元素DOM对象
let contentEl: HTMLElement | null;
/** 平滑滚回顶部（滚动过程中scroll事件会照常触发，按钮组随之自动隐藏） */
const backToTop = () => (contentEl ?? document.getElementById('main-content'))?.scrollTo({ top: 0, behavior: 'smooth' });
/** 根据页面滑动距离更新按钮显隐状态 */
const updateVisibility = () => isVisible.value = (contentEl?.scrollTop ?? 0) > props.threshold;
// 等页面元素加载完成后再去获取主体页面DOM对象
onMounted(() => {
  contentEl = document.getElementById('main-content');
  contentEl?.addEventListener('scroll', updateVisibility);
});
onBeforeUnmount(() => contentEl?.removeEventListener('scroll', updateVisibility));
</script>
<style lang="css" scoped>
@import './fab.css';
</style>
