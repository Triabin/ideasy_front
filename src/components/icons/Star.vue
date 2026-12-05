<!-- Star图标 -->
<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :class="mergedClass" v-bind="filteredAttrs" :style="style">
    <path d="M12 2.5l3.09 6.26 6.91 1.01-5 4.87 1.18 6.88L12 19.27l-6.18 3.25L7 15.64l-5-4.87 6.91-1.01L12 2.5z"></path>
  </svg>
</template>
<script lang="ts" setup>
import { useIconAttrs } from '@/composables/useIconAttrs';
const { mergedClass, filteredAttrs, style } = useIconAttrs();
</script>
