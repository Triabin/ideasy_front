<!-- 关闭图标 -->
<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :class="mergedClass" v-bind="filteredAttrs" :style="style">
    <path d="M6 6l12 12"></path>
    <path d="M18 6L6 18"></path>
  </svg>
</template>
<script lang="ts" setup>
import { useIconAttrs } from '@/composables/useIconAttrs';
const { mergedClass, filteredAttrs, style } = useIconAttrs('fill-none stroke-current stroke-2 [stroke-linecap:round]');
</script>
