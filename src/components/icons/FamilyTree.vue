<!-- 随机家谱图标：父系家族树 -->
<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" :class="mergedClass" v-bind="filteredAttrs" :style="style">
    <!-- 根节点 -->
    <circle cx="512" cy="180" r="96"/>
    <!-- 主干 -->
    <rect x="492" y="260" width="40" height="110" rx="12"/>
    <!-- 横向分支 -->
    <rect x="214" y="350" width="596" height="40" rx="12"/>
    <!-- 分支竖线 -->
    <rect x="214" y="370" width="40" height="110" rx="12"/>
    <rect x="492" y="370" width="40" height="110" rx="12"/>
    <rect x="770" y="370" width="40" height="110" rx="12"/>
    <!-- 子节点 -->
    <circle cx="234" cy="570" r="86"/>
    <circle cx="512" cy="570" r="86"/>
    <circle cx="790" cy="570" r="86"/>
  </svg>
</template>
<script lang="ts" setup>
import { useIconAttrs } from '@/composables/useIconAttrs';
const { mergedClass, filteredAttrs, style } = useIconAttrs();
</script>
