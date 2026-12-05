<!-- 八字（太极）图标 -->
<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" :class="mergedClass" v-bind="filteredAttrs" :style="style">
    <path d="M512 96a416 416 0 0 0 0 832 208 208 0 0 1 0-416 208 208 0 0 0 0-416z"></path>
    <path d="M512 252a52 52 0 1 0 0 104 52 52 0 0 0 0-104z" fill="#FF8910"></path>
    <path d="M512 668a52 52 0 1 0 0 104 52 52 0 0 0 0-104z"></path>
  </svg>
</template>
<script lang="ts" setup>
import { useIconAttrs } from '@/composables/useIconAttrs';
const { mergedClass, filteredAttrs, style } = useIconAttrs();
</script>
