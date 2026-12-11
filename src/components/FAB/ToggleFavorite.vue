<!-- 收藏悬浮按钮组件 -->
<template>
  <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150 ease-in"
      leave-to-class="opacity-0"
  >
    <div v-if="isVisible"
         :title="favorited ? '取消收藏' : '收藏'"
         class="fab-btn cursor-pointer select-none"
         @click.stop="toggleCollect">
      <Star :class="['stroke-[1.8]', '[stroke-linecap:round]', '[stroke-linejoin:round]',
            favorited ? 'fill-warning stroke-warning' : 'fill-none stroke-base-content']"/>
    </div>
  </Transition>
</template>
<script lang="ts" setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import useAppDataStore from '@/stores/appData';
import Star from '@/components/icons/Star.vue';

const isVisible = computed(() => route.path.startsWith('/tools/'));
const favorited = computed(() => appData.favoriteTools.includes(route.path));
const route = useRoute();
const appData = useAppDataStore();
const toggleCollect = () => appData.toggleFavoriteTool(route.path);
</script>
<style lang="css" scoped>
@import './fab.css';
</style>
