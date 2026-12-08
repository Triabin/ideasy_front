<!-- 分享悬浮按钮组件 -->
<template>
  <div title="分享"
       @click="shareTool"
       class="fab-btn size-8 cursor-pointer select-none">
    <Share/>
  </div>
</template>
<script lang="ts" setup>
import { copyText, popupToast } from '@/common/utils.ts';
import Share from "@/components/icons/Share.vue";

const shareTool = async () => {
  const url = location.href;
  try {
    await navigator.share({ title: 'IDEasy', url });
  } catch (_) {
    await copyText(url);
    popupToast('已复制链接到剪贴板，可手动分享', { type: 'success', duration: 2000 });
  }
};
</script>
<style lang="css" scoped>
@import './fab.css';
</style>
