<!-- 国际电话区号速查工具路由页面 -->
<template>
  <div class="w-full flex flex-col gap-4 p-4 overflow-y-auto">
    <h1 class="w-full text-center text-3xl mt-2">国际电话区号查询</h1>
    <p class="text-sm opacity-70 text-center">
      收录国际电信联盟 ITU-T E.164 分配的 {{ regionCount }} 个国家/地区国际长途区号及 {{ serviceCount }} 项国际电话服务。
      输入国家/地区中英文名、ISO 代码可正向查询区号；输入数字（如 86、+1 264、0086）可反向查询所属地区。
    </p>

    <!-- 分区速览卡片（点击筛选） -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
      <button
          v-for="z in ZONES" :key="z.key"
          class="card bg-base-200 shadow-sm border-2 transition-colors text-left"
          :class="zone === z.key ? [z.activeBorder, 'bg-base-300/40'] : 'border-transparent hover:border-base-300'"
          :title="zone === z.key ? '点击取消筛选' : `只看 ${z.digits.map(d => '+' + d).join('/')} 开头区号`"
          @click="zone = zone === z.key ? '' : z.key"
      >
        <div class="card-body p-3 gap-1.5">
          <div class="flex items-center gap-2">
            <span class="badge badge-sm font-mono font-bold" :class="z.badge">{{ z.digits.map(d => '+' + d).join(' ') }}</span>
            <span class="text-sm font-semibold">{{ z.zh }}</span>
            <span class="ml-auto text-xs opacity-50 tabular-nums">{{ zoneCounts[z.key] }}</span>
          </div>
          <p class="text-xs opacity-60 leading-relaxed">{{ z.summary }}</p>
        </div>
      </button>
    </div>

    <!-- 搜索与筛选工具栏 -->
    <div class="card bg-base-200 shadow-sm">
      <div class="card-body py-3 flex-row flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <label class="input input-sm input-bordered flex items-center gap-2 flex-1 min-w-48 bg-base-100">
          <Search class="shrink-0"/>
          <input
              v-model="keyword"
              type="search"
              class="grow"
              placeholder="双向搜索：86 / +1 264 / 0086 / 中国 / Japan / FR / 新加坡"
              spellcheck="false"
          />
        </label>
        <div class="flex items-center gap-1 shrink-0">
          <span v-if="keyword.trim()" class="badge badge-sm font-normal" :class="codeQuery ? 'badge-info' : 'badge-primary'"
                :title="codeQuery ? '已识别为区号，反向查询所属地区' : '已识别为地区名，正向查询区号'">
            {{ codeQuery ? '区号 → 地区（反查）' : '地区 → 区号（正查）' }}
          </span>
          <button class="btn btn-sm" :class="{ 'btn-primary': onlyCommon }" @click="onlyCommon = !onlyCommon"
                  title="只显示最常拨打的国家和地区">仅常用</button>
          <button v-if="hasFilter" class="btn btn-sm btn-ghost" @click="resetFilter">重置</button>
        </div>
        <span class="ml-auto text-xs opacity-60 shrink-0 tabular-nums">匹配 {{ filtered.length }} / {{ ITEMS.length }} 个</span>
      </div>
    </div>

    <!-- 区号列表（反查按区号分组，其余按分区分组） -->
    <div v-for="g in groups" :key="g.key" class="card bg-base-200 shadow-sm">
      <div class="card-body p-3 gap-1">
        <!-- 分组头 -->
        <div class="flex items-center gap-2 px-1 pb-1">
          <span class="badge badge-sm font-mono font-bold" :class="g.badge">{{ g.digits.map(d => '+' + d).join(' / ') }}</span>
          <span class="font-semibold text-sm">{{ g.zh }}</span>
          <span class="text-xs opacity-50 tabular-nums">{{ g.items.length }} 个</span>
        </div>

        <!-- 区号行 -->
        <div
            v-for="(item, i) in g.items" :key="`${item.code}-${item.iso ?? item.zh}-${i}`"
            class="flex items-center gap-2 sm:gap-3 px-2 py-1.5 rounded-box cursor-pointer select-none transition-colors hover:bg-base-100/70"
            role="button"
            tabindex="0"
            :title="`点击复制 ${fullCode(item)}`"
            @click="copyCode(item)"
            @keydown.enter.prevent="copyCode(item)"
            @keydown.space.prevent="copyCode(item)"
        >
          <span class="badge font-mono font-bold justify-center shrink-0" :class="g.badge">+{{ item.code }}</span>
          <span v-if="item.area" class="font-mono text-xs opacity-55 shrink-0" :title="`区号内附加前缀，完整拨号 ${fullCode(item)}`">-{{ item.area }}</span>
          <span class="text-xl leading-none shrink-0">{{ flagOf(item) }}</span>
          <div class="flex flex-col min-w-0 flex-1">
            <div class="flex items-baseline gap-2 flex-wrap">
              <span class="font-semibold truncate">{{ item.zh }}</span>
              <span class="text-xs opacity-45 truncate">{{ item.en }}</span>
            </div>
            <span v-if="item.note" class="text-xs opacity-50 truncate">{{ item.note }}</span>
          </div>
          <div class="hidden sm:flex items-center gap-1 shrink-0">
            <span v-if="item.common" class="badge badge-xs badge-soft badge-success border-transparent">常用</span>
            <span v-if="item.service" class="badge badge-xs badge-soft badge-neutral border-transparent">国际服务</span>
            <span v-if="item.iso" class="badge badge-xs badge-ghost font-mono">{{ item.iso }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 空态 -->
    <div v-if="!groups.length" class="text-center opacity-40 py-10 text-sm flex flex-col items-center gap-2">
      <span>没有匹配「{{ keyword }}」的国家/地区或区号。</span>
      <button v-if="hasFilter" class="btn btn-sm btn-ghost" @click="resetFilter">清空筛选条件</button>
      <span v-else class="text-xs">支持搜索区号数字（86、+1 264、0086）、中文名、英文名或 ISO 两位代码。</span>
    </div>

    <!-- 数据来源说明 -->
    <p class="text-center text-xs opacity-40 pb-2">
      数据依据国际电信联盟（ITU）《E.164 国际公共电信编号计划》运营公报整理；部分国家和地区共用区号，实际拨号规则请以当地运营商为准。
    </p>
  </div>
</template>
<script lang="ts" setup>
import { copyText, popupToast } from '@/common/utils';
import Search from '@/components/icons/Search.vue';
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import {
  fullCode,
  flagOf,
  ITEMS,
  searchDigits,
  ZONES,
  zoneOf,
  type PhoneCodeItem,
  type Zone,
} from './phoneCodeData';

const route = useRoute();

/** 搜索关键词（数字开头视为区号反查，否则视为地区正查） */
const keyword = ref<string>('');
/** 分区筛选（空串为全部） */
const zone = ref<string>('');
/** 只看常用国家/地区 */
const onlyCommon = ref<boolean>(false);

const regionCount = ITEMS.filter(it => !it.service).length;
const serviceCount = ITEMS.length - regionCount;
const zoneCounts: Record<string, number> = Object.fromEntries(
    ZONES.map(z => [z.key, ITEMS.filter(it => zoneOf(it.code).key === z.key).length])
);

const hasFilter = computed(() => !!zone.value || onlyCommon.value || keyword.value.trim() !== '');
const resetFilter = () => {
  keyword.value = '';
  zone.value = '';
  onlyCommon.value = false;
};

/** 是否为区号反查模式：数字或 + 开头 */
const codeQuery = computed(() => /^[+0-9]/.test(keyword.value.trim()));
/** 反查用的纯数字（自动兼容 +、00 前缀与空格分隔写法） */
const codeDigits = computed(() => keyword.value.replace(/\D/g, '').replace(/^0+/, ''));

/** 附加前缀首个数字，用于同区号内排序 */
const areaNum = (it: PhoneCodeItem) => (it.area ? Number(it.area.split('/')[0]) : 0);
/** 区号自然排序：数值 → 附加前缀 → 中文名 */
const byCode = (a: PhoneCodeItem, b: PhoneCodeItem) =>
    Number(a.code) - Number(b.code)
    || a.code.length - b.code.length
    || areaNum(a) - areaNum(b)
    || a.zh.localeCompare(b.zh, 'zh-Hans-CN');
/** 反查匹配等级：完全一致 0 → 区号前缀 1 → 附加前缀匹配 2 */
const codeRank = (it: PhoneCodeItem, q: string) => {
  if (it.code === q || searchDigits(it).includes(q)) return 0;
  if (it.code.startsWith(q)) return 1;
  return 2;
};
/** 正查参与匹配的文本 */
const textOf = (it: PhoneCodeItem) =>
    [it.zh, it.en, it.iso ?? '', it.code, it.area ?? '', it.note ?? ''].join(' ').toLowerCase();

/** 按关键词 + 分区 + 开关过滤并排序后的列表 */
const filtered = computed(() => {
  let list = ITEMS;
  if (zone.value) list = list.filter(it => zoneOf(it.code).key === zone.value);
  if (onlyCommon.value) list = list.filter(it => it.common);
  const raw = keyword.value.trim();
  if (!raw) return [...list].sort(byCode);
  if (codeQuery.value && codeDigits.value) {
    const q = codeDigits.value;
    return list
        .filter(it => searchDigits(it).some(d => d.startsWith(q)))
        .sort((a, b) => codeRank(a, q) - codeRank(b, q) || byCode(a, b));
  }
  const tokens = raw.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter(it => {
    const text = textOf(it);
    return tokens.every(t => text.includes(t));
  });
});

/** 分组结果：反查模式按完整区号分组，便于查看共用区号的地区；其余按 ITU 分区分组 */
const groups = computed<(Zone & { items: PhoneCodeItem[] })[]>(() => {
  if (codeQuery.value && codeDigits.value && !zone.value) {
    const map = new Map<string, PhoneCodeItem[]>();
    filtered.value.forEach(it => {
      const items = map.get(it.code);
      items ? items.push(it) : map.set(it.code, [it]);
    });
    return [...map].map(([code, items]) => {
      const z = zoneOf(code);
      return { ...z, key: code, digits: [code], zh: `${z.zh} · 区号 +${code}`, items };
    });
  }
  return ZONES
      .map(z => ({ ...z, items: filtered.value.filter(it => zoneOf(it.code).key === z.key) }))
      .filter(g => g.items.length > 0);
});

/** 复制完整区号（含附加前缀） */
const copyCode = async (item: PhoneCodeItem) => {
  try {
    await copyText(fullCode(item));
    popupToast(`已复制 ${fullCode(item)}`, { type: 'success', duration: 1500 });
  } catch (e: any) {
    popupToast(e?.message ?? '复制失败', { type: 'error', duration: 2500 });
  }
};

/** 支持 ?code=86 深链：进入页面后直接反查对应区号 */
onMounted(() => {
  const code = String(route.query.code ?? '').trim();
  if (code && /\d/.test(code)) keyword.value = code;
});
</script>
