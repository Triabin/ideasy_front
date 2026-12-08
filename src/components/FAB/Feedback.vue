<!-- 反馈悬浮按钮组件 -->
<template>
  <div title="去GitHub Issues反馈"
       class="fab-btn size-8 cursor-pointer select-none"
       @click="openUrl('https://github.com/Triabin/ideasy_front/issues')">
    <Feedback/>
  </div>
</template>
<script lang="ts" setup>
import { openUrl } from '@/common/utils.ts';
import Feedback from '@/components/icons/Feedback.vue';
</script>
<style lang="css" scoped>
@import './fab.css';
</style>
