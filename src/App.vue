<template>
  <!--
    高度使用 .h-viewport（内部为 100vh → 100dvh 双声明渐进增强，见 styles/index.css）：
    手机上浏览器底部工具栏收起/展开时，dvh 会实时跟随可视区域变化，页面底部不会被遮挡；
    不支持 dvh 的老旧浏览器自动回退到 100vh。PC 端地址栏固定，dvh == 100vh，布局不受影响。
    注意：这里不能叠加 min-h-screen —— 移动端 100vh ≥ dvh，且 min-height 优先于 height，
    会把容器撑得比可视区域高，底部内容反而被浏览器工具栏遮挡。
    根容器使用 daisyUI drawer：移动端（<md）通过导航栏汉堡按钮从右侧滑出抽屉菜单，
    桌面端抽屉不可触发、不占布局空间。
  -->
  <div class="drawer drawer-end w-screen h-viewport">
    <!-- 抽屉开关：checkbox 状态用 v-model 同步，便于点击菜单项后程序化关闭 -->
    <input id="nav-drawer" v-model="drawerOpen" type="checkbox" class="drawer-toggle"/>
    <!--
      页面主体内容。
      高度必须显式钉住视口（.h-viewport）：.drawer 是 grid 容器，隐式行按内容 auto 撑高，
      若不约束 drawer-content 高度，内部 flex-1 min-h-0 链条失效，contentArea 不会溢出，
      页面将整体无法滚动（body 是 overflow-hidden，没有兜底滚动条）。
    -->
    <div class="drawer-content h-viewport flex flex-col gap-0.5 pb-[env(safe-area-inset-bottom)]">
      <!-- 头部 -->
      <div class="shrink-0 min-h-16 h-16 flex justify-center items-center bg-base-300/50 shadow-sm">
        <!-- 头部内容区：移动端占满视口宽，md 及以上才使用定宽居中，避免小屏被挤压溢出 -->
        <div class="navbar w-full max-md:px-3 md:w-3xl lg:w-5xl xl:w-7xl 2xl:w-360 flex items-center">
          <!-- 导航栏左侧 -->
          <div class="navbar-start text-2xl">
            <NavbarLeft/>
          </div>
          <!-- 导航栏中间 -->
          <!-- <div class="navbar-center"> -->
            <!-- <TopNav :routes="navs"/>-->
          <!-- </div> -->
          <!-- 导航栏右侧 -->
          <div class="navbar-end gap-1.5 md:gap-3 md:flex-1">
            <NavbarRight/>
          </div>
        </div>
      </div>
      <!-- 主体 -->
      <div id="main" ref="mainWrapper" class="flex-1 flex justify-center min-h-0 overflow-hidden">
        <!-- 主体内容区：同头部，移动端占满视口宽 -->
        <div id="main-content" ref="contentArea" class="w-full h-full md:w-3xl lg:w-5xl xl:w-7xl 2xl:w-360 bg-base-100 overflow-y-scroll no-scrollbar">
          <RouterView/>
        </div>
      </div>
    </div>
    <!-- 移动端侧边抽屉组件 -->
    <DrawerSide @open-drawer-link="openDrawerLink"/>
    <!-- 悬浮导航栏（返回首页 + 回到顶部）：下滑超过阈值后显示，显隐/摆放逻辑见 FAB 组件 -->
    <FAB :threshold="300"/>
  </div>
</template>

<script lang="ts" setup>
import { ref, useTemplateRef } from 'vue';
import { openUrl } from '@/common/utils.ts';
import useWheelOuter2Inner from '@/composables/useWheelOuter2Inner.ts';
import useScrollRestoration from '@/composables/useScrollRestoration.ts';
import NavbarRight from '@/components/NavbarRight';
import NavbarLeft from '@/components/NavbarLeft';
import DrawerSide from '@/components/DrawerSide';
import FAB from '@/components/FAB';

/* ---------------- 移动端抽屉 ---------------- */
// 抽屉开合状态（绑定 drawer-toggle checkbox 的 v-model）
const drawerOpen = ref(false);
/** 点击抽屉内的外链：打开链接并关闭抽屉 */
const openDrawerLink = (url: string) => openUrl(url, { afterOpen: () => drawerOpen.value = false });
// 主体外层容器与内容滚动区
const mainWrapper = useTemplateRef<HTMLElement>('mainWrapper');
const contentArea = useTemplateRef<HTMLElement>('contentArea');
/* ---------------- 侧边滚轮 → 内容区平滑滚动 ---------------- */
useWheelOuter2Inner(mainWrapper, contentArea);
useScrollRestoration(contentArea);
</script>
