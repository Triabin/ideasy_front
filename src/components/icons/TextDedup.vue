<!-- 文本去重图标：若干文本行 + 右下角删除叉号 -->
<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" :class="mergedClass" v-bind="filteredAttrs" :style="style">
    <rect x="96" y="112" width="832" height="76" rx="20"/>
    <rect x="96" y="268" width="832" height="76" rx="20"/>
    <rect x="96" y="424" width="480" height="76" rx="20"/>
    <rect x="96" y="580" width="480" height="76" rx="20"/>
    <rect x="-30" y="-130" width="60" height="260" rx="16" transform="translate(760 748) rotate(45)"/>
    <rect x="-30" y="-130" width="60" height="260" rx="16" transform="translate(760 748) rotate(-45)"/>
  </svg>
</template>
<script lang="ts" setup>
import { useIconAttrs } from '@/composables/useIconAttrs';
const { mergedClass, filteredAttrs, style } = useIconAttrs();
</script>
