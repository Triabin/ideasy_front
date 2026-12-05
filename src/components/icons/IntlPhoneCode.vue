<!-- 国际电话区号图标：地球 -->
<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" :class="mergedClass" v-bind="filteredAttrs" :style="style">
    <!-- 外圈圆环 -->
    <path fill-rule="evenodd" d="
      M64 512 A448 448 0 1 1 960 512 A448 448 0 1 1 64 512 Z
      M160 512 A352 352 0 1 0 864 512 A352 352 0 1 0 160 512 Z
    "/>
    <!-- 中央经线环 -->
    <path fill-rule="evenodd" d="
      M336 512 A176 352 0 1 1 688 512 A176 352 0 1 1 336 512 Z
      M424 512 A88 264 0 1 0 600 512 A88 264 0 1 0 424 512 Z
    "/>
    <!-- 赤道横线 -->
    <rect x="160" y="472" width="704" height="80"/>
  </svg>
</template>
<script lang="ts" setup>
import { useIconAttrs } from '@/composables/useIconAttrs';
const { mergedClass, filteredAttrs, style } = useIconAttrs();
</script>
