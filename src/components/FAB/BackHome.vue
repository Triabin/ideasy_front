<!-- 返回首页悬浮按钮组件 -->
<template>
  <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150 ease-in"
      leave-to-class="opacity-0"
  >
    <div v-if="!isHome"
         title="返回首页"
         class="fab-btn size-8 cursor-pointer select-none"
         @click="goHome">
      <Home/>
    </div>
  </Transition>
</template>
<script lang="ts" setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Home from '@/components/icons/Home.vue';

const route = useRoute();
const router = useRouter();
/** 是否已在首页：首页上不显示"返回首页"按钮（根路径 / 会被路由重定向到 /home） */
const isHome = computed(() => route.path === '/home');
/** 返回首页（程序化导航会触发 scrollRestoration 将内容区滚回顶部） */
const goHome = () => router.push('/home');
</script>
<style lang="css" scoped>
@import './fab.css';
</style>
