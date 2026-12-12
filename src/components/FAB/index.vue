<!-- 悬浮按钮（FAB，Floating Action Button）组件 -->
<template>
  <FABOnTouch v-if="isMobile()"/>
  <FABDesktop v-else/>
</template>
<script lang="ts" setup>
import { isMobile } from '@/common/utils.ts';
import FABOnTouch from './FABOnTouch.vue';
import FABDesktop from './FABDesktop.vue';
</script>
