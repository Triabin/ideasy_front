<!-- 微信图标 -->
<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :class="mergedClass" v-bind="filteredAttrs" :style="style">
    <!-- 大气泡（含两个眼睛镂空） -->
    <path fill-rule="evenodd" d="M9 2.6a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm-2.4 3.5a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Zm4.8 0a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Z"></path>
    <!-- 小气泡（含两个眼睛镂空） -->
    <path fill-rule="evenodd" d="M16.2 10.4a5.2 5.2 0 1 1 0 10.4 5.2 5.2 0 0 1 0-10.4Zm-1.9 3.1a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9Zm3.8 0a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9Z"></path>
  </svg>
</template>
<script lang="ts" setup>
import { useIconAttrs } from '@/composables/useIconAttrs';
const { mergedClass, filteredAttrs, style } = useIconAttrs();
</script>
