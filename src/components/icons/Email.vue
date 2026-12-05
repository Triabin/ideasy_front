<!-- 邮箱图标 -->
<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" :class="mergedClass" v-bind="filteredAttrs" :style="style">
    <path fill-rule="evenodd" d="
      M168 224 h688 a72 72 0 0 1 72 72 v432 a72 72 0 0 1 -72 72 h-688 a72 72 0 0 1 -72 -72 v-432 a72 72 0 0 1 72 -72 Z
      M168 316 L512 566 L856 316 L856 404 L512 654 L168 404 Z
    "/>
  </svg>
</template>
<script lang="ts" setup>
import { useIconAttrs } from '@/composables/useIconAttrs';
const { mergedClass, filteredAttrs, style } = useIconAttrs();
</script>
