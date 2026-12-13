<!-- 身份证图标 -->
<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" :class="mergedClass" v-bind="filteredAttrs" :style="style">
    <path fill-rule="evenodd" d="M144 128h736a96 96 0 0 1 96 96v576a96 96 0 0 1-96 96H144a96 96 0 0 1-96-96V224a96 96 0 0 1 96-96Zm0 80a16 16 0 0 0-16 16v576a16 16 0 0 0 16 16h736a16 16 0 0 0 16-16V224a16 16 0 0 0-16-16H144Z"/>
    <circle cx="328" cy="416" r="104"/>
    <path d="M136 752c16-152 88-224 192-224s176 72 192 224H136Zm424-368h304v64H560v-64Zm0 144h304v64H560v-64Zm0 144h208v64H560v-64Z"/>
  </svg>
</template>
<script lang="ts" setup>
import { useIconAttrs } from '@/composables/useIconAttrs';
const { mergedClass, filteredAttrs, style } = useIconAttrs();
</script>
