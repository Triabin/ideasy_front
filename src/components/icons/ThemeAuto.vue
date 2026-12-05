<!-- 主题模式自动图标 -->
<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" :class="mergedClass" v-bind="filteredAttrs" :style="style">
    <path d="M864 512A352 352 0 1 0 512 864V960A448 448 0 1 1 512 64a448 448 0 0 1 0 896v-96A352 352 0 0 0 864 512z"></path>
    <path d="M512 224a288 288 0 0 0 0 576v-576z"></path>
  </svg>
</template>
<script lang="ts" setup>
import { useIconAttrs } from '@/composables/useIconAttrs';
const { mergedClass, filteredAttrs, style } = useIconAttrs();
</script>
