<!-- 分享悬浮按钮组件 -->
<template>
  <div title="分享"
       class="fab-btn cursor-pointer select-none"
       @click="openShare">
    <Share/>
  </div>
  <Teleport to="body">
    <dialog ref="dlg" class="modal" @close="onClosed">
      <div class="modal-box w-11/12 max-w-xl">
        <!-- 标题栏 -->
        <h3 class="mb-4 md:mb-6 font-bold text-lg text-center">分享</h3>

        <!-- 第一排：左侧网页预览，右侧二维码 -->
        <div class="flex flex-col sm:flex-row gap-4">
          <!-- 网页预览：用 iframe 渲染要分享的网址，点击可在新标签页打开 -->
          <a v-if="!isMobileDevice" :href="shareUrl" target="_blank" rel="noopener noreferrer"
             class="group flex flex-col grow min-w-0 rounded-xl border border-base-300 bg-base-100 overflow-hidden
                    hover:border-primary transition-colors">
            <!-- 缩小渲染的网页：外层高度由内容撑开，窄屏时用 min-h 兜底，避免高度塌陷不可见 -->
            <div ref="previewBox" class="relative w-full grow min-h-40 bg-base-100 overflow-hidden">
              <iframe v-if="previewUrl"
                      :src="previewUrl"
                      class="absolute top-0 left-0 w-7xl h-200 origin-top-left border-0 pointer-events-none"
                      :style="{ transform: `scale(${previewScale})` }"
                      title="网页预览"
                      loading="lazy"
                      tabindex="-1"
                      aria-hidden="true"></iframe>
              <span class="absolute right-2 bottom-2 px-2 py-0.5 rounded bg-base-content/70 text-base-100
                           text-[11px] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                点击在新标签页打开
              </span>
            </div>
          </a>
          <!-- 二维码 -->
          <div class="shrink-0 self-center flex flex-col items-center gap-1.5">
            <div class="p-2 bg-white rounded-lg border border-base-300">
              <div v-if="qrSvg" class="size-36 [&>svg]:w-full [&>svg]:h-full" v-html="qrSvg"></div>
              <div v-else class="size-36 flex items-center justify-center text-xs opacity-50">生成中…</div>
            </div>
            <span class="text-xs opacity-60">扫码打开网页</span>
          </div>
        </div>

        <!-- 链接 -->
        <div class="mt-4 flex items-center gap-2 rounded-lg bg-base-200 px-3 py-2">
          <span class="grow min-w-0 font-mono text-xs truncate">{{ shareUrl }}</span>
          <button class="btn btn-xs shrink-0" @click="copyLink">复制链接</button>
        </div>

        <!-- 第二排：分享渠道，悬浮时分为左（网址）右（二维码）两部分 -->
        <div class="mt-5 grid grid-cols-3 gap-3">
          <div v-for="t in SHARE_TARGETS" :key="t.key"
               class="share-split relative h-18 rounded-xl border border-base-300 bg-base-100
                      overflow-hidden transition-colors hover:border-primary">
            <!-- 默认态 -->
            <div class="split-idle absolute inset-0 flex flex-col items-center justify-center gap-1.5 pointer-events-none">
              <component :is="t.icon" :class="['w-6 h-6 fill-current', t.color]"/>
              <span class="text-xs">{{ t.label }}</span>
            </div>
            <!-- 悬浮态：左半分享网址，右半分享二维码 -->
            <div class="split-actions absolute inset-0 grid grid-cols-2 divide-x divide-base-300">
              <button type="button"
                      class="flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors hover:bg-base-200"
                      :title="t.urlTip"
                      @click="shareTo(t.key, 'url')">
                <Copy class="w-4 h-4 opacity-70"/>
                <span class="text-[11px]">{{ t.urlLabel }}</span>
              </button>
              <button type="button"
                      class="flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors hover:bg-base-200"
                      :title="t.qrTip"
                      @click="shareTo(t.key, 'qr')">
                <QRGen class="w-4 h-4 opacity-70"/>
                <span class="text-[11px]">二维码</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  </Teleport>
</template>
<script lang="ts" setup>
import Share from '@/components/icons/Share.vue';
import QQ from '@/components/icons/QQ.vue';
import WeChat from '@/components/icons/WeChat.vue';
import Copy from '@/components/icons/Copy.vue';
import QRGen from '@/components/icons/QRGen.vue';
import { generateSvg, generatePngDataURL, type QrOptions } from '@/views/Tools/QRGen/qrGenerator';
import { copyText, isMobile, popupToast } from '@/common/utils';
import {
  ref,
  useTemplateRef,
  onMounted,
  onBeforeUnmount,
  type Component,
} from 'vue';

/** 是否为移动端设备 */
const isMobileDevice = isMobile();
/** 预览用的 iframe 视口宽度 */
const PREVIEW_W = 1280;
/** 二维码生成参数 */
const QR_OPTIONS: QrOptions = {
  margin: 1,
  width: 160,
  ecLevel: 'M',
  darkColor: '#000000FF',
  lightColor: '#FFFFFFFF',
};

const dlg = useTemplateRef<HTMLDialogElement>('dlg');
/** 当前要分享的链接 */
const shareUrl = ref('');
/** iframe 预览的地址（弹窗关闭时清空，避免后台重复加载） */
const previewUrl = ref('');
/** 生成好的二维码SVG */
const qrSvg = ref('');

/** 预览容器与缩放比例 */
const previewBox = useTemplateRef<HTMLElement>('previewBox');
const previewScale = ref(0.3);
let previewObserver: ResizeObserver | null = null;

/** 分享渠道配置 */
type ShareTargetKey = 'qq' | 'wechat' | 'copy';
const SHARE_TARGETS: {
  key: ShareTargetKey;
  label: string;
  urlLabel: string;
  urlTip: string;
  qrTip: string;
  icon: Component;
  color: string;
  /** 调起客户端的协议，无则表示仅复制 */
  scheme?: string;
}[] = [
  {
    key: 'qq',
    label: 'QQ',
    urlLabel: '网址',
    urlTip: '复制网址并打开QQ',
    qrTip: '复制二维码图片并打开QQ',
    icon: QQ,
    color: 'text-[#12B7F5]',
    scheme: isMobileDevice ? 'mqqwpa://' : 'tencent://',
  },
  {
    key: 'wechat',
    label: '微信',
    urlLabel: '网址',
    urlTip: '复制网址并打开微信',
    qrTip: '复制二维码图片并打开微信',
    icon: WeChat,
    color: 'text-[#07C160]',
    scheme: 'weixin://',
  },
  {
    key: 'copy',
    label: '复制',
    urlLabel: '链接',
    urlTip: '复制链接',
    qrTip: '复制二维码图片',
    icon: Copy,
    color: 'text-base-content',
  },
];

/** 生成分享用的二维码 */
const generateQr = async () => {
  try {
    qrSvg.value = await generateSvg(shareUrl.value, QR_OPTIONS);
  } catch {
    qrSvg.value = '';
    popupToast('二维码生成失败，可直接复制链接分享', { type: 'warning' });
  }
}

/** 打开分享弹窗：抓取当前页面信息并生成二维码 */
const openShare = async () => {
  shareUrl.value = location.href;
  qrSvg.value = '';
  if (!dlg.value?.open) dlg.value?.showModal();
  // 打开后再设置 iframe 地址，保证每次打开都是最新页面
  previewUrl.value = isMobileDevice ? '' : shareUrl.value;
  await generateQr();
}

/** 关闭后清理预览，避免 iframe 在后台继续占用资源 */
const onClosed = () => previewUrl.value = '';

/** 复制链接 */
const copyLink = async () => {
  await copyText(shareUrl.value);
  popupToast('链接已复制到剪贴板', { type: 'success', duration: 1500 });
}

/** 复制二维码图片到剪贴板 */
const copyQrImage = async () => {
  try {
    // 复制用更高分辨率，粘贴到聊天软件后更清晰
    const dataURL = await generatePngDataURL(shareUrl.value, { ...QR_OPTIONS, width: 512 });
    const blob = await (await fetch(dataURL)).blob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}

/**
 * 通过隐藏 iframe 触发自定义协议，避免未安装对应软件时主页面跳转到错误页
 * @param scheme {string} 应用协议
 */
const launchApp = (scheme: string) => {
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  iframe.src = scheme;
  document.body.appendChild(iframe);
  setTimeout(() => iframe.remove(), 1000);
}

/**
 * 分享到指定渠道
 * @param key 渠道
 * @param part url：复制网址；qr：复制二维码图片
 */
const shareTo = async (key: ShareTargetKey, part: 'url' | 'qr') => {
  const target = SHARE_TARGETS.find((t) => t.key === key);
  if (!target) return;
  if (part === 'url') {
    await copyText(shareUrl.value);
  } else if (!(await copyQrImage())) {
    popupToast('复制二维码图片失败，当前浏览器可能不支持图片写入剪贴板', { type: 'warning' });
    return;
  }
  if (target.scheme) {
    // 复制后直接调起应用，无需再提示
    launchApp(target.scheme);
    return;
  }
  // 仅复制的渠道使用弹窗提示
  popupToast(`${part === 'url' ? '网址' : '二维码图片'}已复制到剪贴板`, { type: 'success', duration: 1500 });
}

onMounted(() => {
  if (!previewBox.value) return;
  // 弹窗打开后容器才有宽度，据此计算 iframe 的缩放比例
  previewObserver = new ResizeObserver((entries) => {
    const width = entries[0]?.contentRect.width ?? 0;
    if (width > 0) previewScale.value = width / PREVIEW_W;
  });
  previewObserver.observe(previewBox.value);
});
onBeforeUnmount(() => {
  previewObserver?.disconnect();
  previewObserver = null;
});
</script>
<style lang="css" scoped>
@import './fab.css';

/* 分享渠道：默认展示单个按钮，悬浮时切换为左右两部分 */
.split-idle {
  transition: opacity 0.15s;
}

.split-actions {
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s;
}

@media (hover: hover) {
  .share-split:hover .split-idle {
    opacity: 0;
  }
  .share-split:hover .split-actions {
    opacity: 1;
    pointer-events: auto;
  }
}

/* 触屏设备没有hover，直接展示左右两个操作 */
@media (hover: none) {
  .split-idle {
    display: none;
  }
  .split-actions {
    opacity: 1;
    pointer-events: auto;
  }
}
</style>
