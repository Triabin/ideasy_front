<!-- 随机家谱生成页面路由组件 -->
<template>
  <div class="w-full flex flex-col gap-4 p-4 overflow-y-auto">
    <h1 class="w-full text-center text-3xl mt-2">随机家谱</h1>
    <p class="text-sm opacity-70 text-center max-w-3xl self-center">
      按代数、姓氏、字辈与各代男女数量规则随机生成父系家族树，支持展开 / 折叠、路径高亮、手动或自动换名、删除后代与查看指定分支，并可导出 PNG、SVG 和 Mermaid。
    </p>

    <!-- 生成设置 -->
    <div class="card bg-base-200 shadow-sm">
      <div class="card-body gap-4">
        <h2 class="card-title text-base">生成设置</h2>
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <label class="join shrink-0">
            <span class="btn btn-sm join-item pointer-events-none">家谱代数</span>
            <input v-model.number="generations" type="number" class="input input-sm join-item w-24 font-mono"
                   :min="2" :max="MAX_GENERATIONS" title="最低 2 代，最高 20 代"/>
          </label>
          <label class="flex items-center gap-2 shrink-0">
            <span class="opacity-60">姓氏</span>
            <input v-model="surname" type="text" maxlength="4" class="input input-sm input-bordered w-24"
                   placeholder="如：王" spellcheck="false"/>
          </label>
          <label class="flex items-center gap-2 shrink-0">
            <span class="opacity-60">字辈</span>
            <input v-model="generationChars" type="text" maxlength="24" class="input input-sm input-bordered w-60"
                   placeholder="如：德文志国光明正大" spellcheck="false"/>
          </label>
          <label class="label cursor-pointer gap-2 p-0 shrink-0"
                 :class="{ 'opacity-50': !generationChars.trim() }"
                 title="有字辈的家族中，不使用字辈取名的情况极少。开启后每位成员约有 3% 概率跳过字辈。">
            <input v-model="allowNonGeneration" type="checkbox" class="toggle toggle-sm toggle-primary"
                   :disabled="!generationChars.trim()"/>
            <span>允许极少数成员不用字辈（约 3%）</span>
          </label>
          <label class="label cursor-pointer gap-2 p-0 shrink-0"
                 title="开启后可逐代指定男女人数；关闭时每代男女数量全部随机">
            <input v-model="useGenerationRules" type="checkbox" class="toggle toggle-sm toggle-primary"/>
            <span class="text-sm font-semibold">逐代指定人数</span>
          </label>
        </div>

        <p v-if="generationCharError" class="text-sm text-error" role="alert">{{ generationCharError }}</p>

        <!-- 各代人数：开关开启后才显示并生效 -->
        <div class="flex flex-col gap-2">
          <div v-if="useGenerationRules" class="flex flex-col gap-2">
            <p class="text-xs opacity-50 indent-2">
              随机时无需填写数字；指定条件时，每代每个性别最多 {{ MAX_PER_GENDER }} 人
            </p>
            <div v-for="(rule, index) in generationRules" :key="index"
                 class="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-base-100/70 px-3 py-2 text-sm"
            >
              <span class="badge badge-outline w-20 shrink-0 justify-center whitespace-nowrap">第 {{ index + 1 }} 代</span>
              <template v-if="index === 0">
                <span class="font-mono">男 ＝ 1</span>
                <span class="font-mono">女 ＝ 0</span>
                <span class="text-xs opacity-50">第 1 代固定为一名男性始祖</span>
              </template>
              <template v-else>
                <label class="flex items-center gap-2">
                  <span class="opacity-60">男</span>
                  <select v-model="rule.male.operator" class="select select-sm select-bordered w-20" title="男性人数条件">
                    <option value="random">随机</option>
                    <option value="≥">&ge;</option>
                    <option value=">">&gt;</option>
                    <option value="＝">=</option>
                    <option value="<">&lt;</option>
                    <option value="≤">&le;</option>
                  </select>
                  <input v-model.number="rule.male.value" type="number" min="0" :max="MAX_PER_GENDER"
                         class="input input-sm input-bordered w-20 font-mono"
                         :disabled="rule.male.operator === 'random'" title="男性人数条件值"/>
                </label>
                <label class="flex items-center gap-2">
                  <span class="opacity-60">女</span>
                  <select v-model="rule.female.operator" class="select select-sm select-bordered w-20" title="女性人数条件">
                    <option value="random">随机</option>
                    <option value="≥">&ge;</option>
                    <option value=">">&gt;</option>
                    <option value="＝">=</option>
                    <option value="<">&lt;</option>
                    <option value="≤">&le;</option>
                  </select>
                  <input v-model.number="rule.female.value" type="number" min="0" :max="MAX_PER_GENDER"
                         class="input input-sm input-bordered w-20 font-mono"
                         :disabled="rule.female.operator === 'random'" title="女性人数条件值"/>
                </label>
              </template>
            </div>
          </div>
        </div>

        <div class="text-xs opacity-50 flex flex-col gap-1">
          <p>第 1 代固定为 1 位男性始祖；第 2 代起挂接到上一代男性。开启“逐代指定人数”后按各代规则生成，关闭时每代男女各自随机 1-3 人。</p>
          <p>字辈按代依次取用且不循环：第 1 代用第 1 字，第 2 代用第 2 字……字辈非空时，字数必须不少于家谱代数；不填字辈则按普通随机姓名生成。</p>
          <p>生成后默认全部展开，可手动折叠。代数上限 {{ MAX_GENERATIONS }} 代，每代每个性别最多 {{ MAX_PER_GENDER }} 人，单次生成总人数上限 {{ MAX_TOTAL_MEMBERS }} 人。</p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <button class="btn btn-primary btn-sm shrink-0" @click="generate">生成家谱</button>
          <button class="btn btn-sm shrink-0" :disabled="!roots.length" @click="setAllExpanded(true)">全部展开</button>
          <button class="btn btn-sm shrink-0" :disabled="!roots.length" @click="setAllExpanded(false)">全部折叠</button>
          <button class="btn btn-sm shrink-0" :disabled="!roots.length" @click="centerTree">回到始祖</button>
          <button class="btn btn-sm btn-outline shrink-0" :disabled="!roots.length" @click="openPreview">全局预览</button>
          <button class="btn btn-sm shrink-0" :disabled="!focusedBranchId" @click="showAllBranches()">显示全部分支</button>
          <button class="btn btn-sm shrink-0" :disabled="!roots.length" @click="clearTree">清空</button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs opacity-80 shrink-0">导出家谱：</span>
          <button class="btn btn-outline btn-xs shrink-0" :disabled="!roots.length || exporting"
                  title="把当前可见家谱绘制成 PNG 图片下载" @click="exportFamily('png')">
            {{ exporting ? '导出中…' : '导出图片 PNG' }}
          </button>
          <button class="btn btn-outline btn-xs shrink-0" :disabled="!roots.length || exporting"
                  title="把当前可见家谱保存为可无限缩放的 SVG 矢量图" @click="exportFamily('svg')">
            导出矢量图 SVG
          </button>
          <button class="btn btn-outline btn-xs shrink-0" :disabled="!roots.length || exporting"
                  title="把当前可见家谱保存为 Mermaid flowchart 源码（.mmd）" @click="exportFamily('mermaid')">
            导出 Mermaid
          </button>
          <p v-if="exportVisibilityHint" class="basis-full text-xs text-warning indent-2">{{ exportVisibilityHint }}</p>
        </div>
      </div>
    </div>

    <!-- 家谱结果 -->
    <div class="card bg-base-200 shadow-sm grow">
      <div class="card-body gap-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="card-title text-base">家谱</h2>
          <div v-if="roots.length" class="flex flex-wrap items-center gap-2 shrink-0">
            <span class="badge badge-outline font-mono">共 {{ total }} 人 · {{ maxGeneration }} 代</span>
            <span class="badge badge-outline font-mono">男 {{ genderTotals.male }} · 女 {{ genderTotals.female }}</span>
            <span v-if="focusedBranchId" class="badge badge-outline font-mono">当前显示 {{ layout.nodes.length }} 人</span>
            <span v-if="layout.maxGeneration < maxGeneration" class="badge badge-outline font-mono">
              当前展开 {{ layout.maxGeneration }} 代
            </span>
          </div>
        </div>

        <div v-if="!roots.length" class="py-10 text-center opacity-50 text-sm">
          暂无数据，设置参数后点击“生成家谱”开始。
        </div>

        <template v-else>
          <div v-if="endedAt" class="alert alert-warning text-sm py-2">
            第 {{ endedAt }} 代人数为 0，或上一代没有男性成员，家谱实际生成至第 {{ maxGeneration }} 代。
          </div>
          <div v-if="focusedMember" class="alert alert-info text-sm py-2 flex flex-wrap items-center gap-2">
            <span>正在查看 {{ focusedMember.name }} 所在分支：始祖到该成员只保留直系关系，各代旁系兄弟姐妹已隐藏，此成员的后代正常显示。</span>
            <button class="btn btn-xs btn-outline" @click="showAllBranches()">显示全部分支</button>
          </div>
          <p class="text-xs opacity-50">
            每一行代表一代，各代从中间向两侧紧凑排列；树过宽时可横向滚动，或点击「全局预览」在一屏内查看完整结构。点击成员卡片可高亮其到始祖的连线，再次点击取消。节点支持折叠、手动或自动换名、删除全部后代及查看此分支。
          </p>

          <div class="overflow-hidden rounded-xl border border-base-300 bg-base-100/60">
            <div class="flex">
              <!-- 左侧代际标签：横向滚动时保持固定 -->
              <div class="relative shrink-0 border-r border-base-300/70 bg-base-200/40"
                   :style="{ width: '4.75rem', height: `${layout.totalHeight}px` }"
              >
                <div v-for="row in layout.rows" :key="row.generation"
                     class="absolute right-2 -translate-y-1/2"
                     :style="{ top: `${row.centerY}px` }"
                >
                  <span class="badge badge-sm badge-ghost whitespace-nowrap">第 {{ row.generation }} 代</span>
                </div>
              </div>

              <!-- 树画布：每行一代，横向可滚动 -->
              <div ref="treeScrollRef" class="min-w-0 flex-1 overflow-x-auto">
                <div class="relative mx-auto"
                     :style="{ width: `${layout.totalWidth}px`, height: `${layout.totalHeight}px` }"
                >
                  <svg class="pointer-events-none absolute inset-0 text-base-content"
                       :width="layout.totalWidth" :height="layout.totalHeight"
                       :viewBox="`0 0 ${layout.totalWidth} ${layout.totalHeight}`"
                       fill="none" aria-hidden="true"
                  >
                    <g>
                      <path v-for="edge in normalEdges"
                            :key="`${edge.from.member.id}-${edge.to.member.id}`"
                            :d="edge.path"
                            stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5"
                            stroke-linecap="round" stroke-linejoin="round"
                      />
                    </g>
                    <g class="text-primary">
                      <path v-for="edge in highlightedEdges"
                            :key="`${edge.from.member.id}-${edge.to.member.id}`"
                            :d="edge.path"
                            stroke="currentColor" stroke-opacity="1" stroke-width="2.5"
                            stroke-linecap="round" stroke-linejoin="round"
                      />
                    </g>
                  </svg>

                  <div v-for="node in layout.nodes" :key="node.member.id"
                       class="absolute"
                       :style="{
                         left: `${node.x - NODE_WIDTH / 2}px`,
                         top: `${node.y}px`,
                         width: `${NODE_WIDTH}px`,
                         height: `${NODE_HEIGHT}px`,
                       }"
                  >
                    <FamilyNode :member="node.member"
                                :selected="selectedId === node.member.id"
                                :highlighted="selectedPathIds.has(node.member.id)"
                                @rename="openRenameDialog"
                                @focus="focusBranch"
                                @delete="openDeleteDialog"
                                @select="selectMember"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- 整棵树全局预览：按当前可见布局自动缩放至一屏 -->
    <dialog ref="previewDialogRef" class="modal">
      <div class="modal-box w-[96vw] max-w-none h-[92vh] max-h-none flex flex-col p-4">
        <div class="flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 class="font-bold text-lg">全局预览</h3>
            <p class="text-xs opacity-50">当前显示 {{ layout.nodes.length }} 人 · {{ layout.maxGeneration }} 代，已按比例缩放至一屏</p>
          </div>
          <button class="btn btn-sm" @click="previewDialogRef?.close()">关闭</button>
        </div>
        <div class="mt-3 min-h-0 flex-1 overflow-hidden rounded-lg border border-base-300 bg-base-100">
          <svg class="h-full w-full"
               :viewBox="`0 0 ${layout.totalWidth} ${layout.totalHeight}`"
               preserveAspectRatio="xMidYMid meet" aria-label="家谱全局预览">
            <g fill="none" stroke="#94a3b8" stroke-opacity="0.65" stroke-width="1.5"
               stroke-linecap="round" stroke-linejoin="round">
              <path v-for="edge in layout.edges" :key="`${edge.from.member.id}-${edge.to.member.id}`" :d="edge.path"/>
            </g>
            <g v-for="node in layout.nodes" :key="node.member.id"
               :transform="`translate(${node.x - NODE_WIDTH / 2}, ${node.y})`">
              <rect :width="NODE_WIDTH" :height="NODE_HEIGHT" rx="11" fill="#ffffff" stroke="#cbd5e1"/>
              <rect width="3" :height="NODE_HEIGHT"
                    :fill="node.member.gender === 'male' ? '#3b82f6' : '#ec4899'"/>
              <text x="12" y="28" font-size="14" font-weight="600" fill="#0f172a">{{ node.member.name }}</text>
              <text x="12" y="52" font-size="10" fill="#64748b">
                {{ node.member.gender === 'male' ? '男' : '女' }} · 第 {{ node.member.generation }} 代<template v-if="node.member.generationChar"> · 字辈 {{ node.member.generationChar }}</template>
              </text>
            </g>
          </svg>
        </div>
        <p class="mt-2 text-xs opacity-50 shrink-0">预览与当前展开、折叠及分支隐藏状态一致；关闭后可继续操作详细家谱。</p>
      </div>
      <form method="dialog" class="modal-backdrop"><button aria-label="关闭全局预览">关闭</button></form>
    </dialog>

    <!-- 手动 / 自动换名 -->
    <dialog ref="renameDialogRef" class="modal" @close="editingMember = null">
      <div class="modal-box">
        <h3 class="font-bold text-lg">修改姓名</h3>
        <p v-if="editingMember" class="mt-1 text-sm opacity-60">第 {{ editingMember.generation }} 代 · {{ editingMember.gender === 'male' ? '男' : '女' }}</p>
        <label class="form-control mt-4 w-full">
          <span class="label-text mb-2">名字（不含姓氏）</span>
          <label class="input input-bordered flex items-center gap-2">
            <span v-if="editingMember" class="shrink-0 opacity-60">{{ editingMember.surname }}</span>
            <input ref="renameInputRef" v-model="renameGivenName" type="text" maxlength="8"
                   class="grow" placeholder="请输入名字" spellcheck="false" @keyup.enter.prevent="saveManualName"/>
          </label>
        </label>
        <p class="mt-2 text-xs opacity-50">可直接输入名字保存，或使用随机换名；同一家谱中不能与其他成员重名。</p>
        <div class="modal-action">
          <button class="btn btn-ghost" @click="renameDialogRef?.close()">取消</button>
          <button class="btn btn-outline" @click="randomizeName">随机换名</button>
          <button class="btn btn-primary" @click="saveManualName">保存姓名</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button aria-label="关闭换名弹窗">关闭</button></form>
    </dialog>

    <!-- 删除节点及其后代的二次确认 -->
    <dialog ref="deleteDialogRef" class="modal" @close="deletingMember = null">
      <div class="modal-box">
        <h3 class="font-bold text-lg text-error">确认删除分支？</h3>
        <p v-if="deletingMember" class="mt-4 text-sm leading-6">
          将删除 <strong>{{ deletingMember.name }}</strong>（第 {{ deletingMember.generation }} 代）及其全部后代，
          共 <strong>{{ deleteTargetCount }}</strong> 名成员。此操作无法撤销。
        </p>
        <div class="modal-action">
          <button class="btn btn-ghost" @click="deleteDialogRef?.close()">取消</button>
          <button class="btn btn-error" @click="confirmDelete">确认删除</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button aria-label="关闭删除确认弹窗">关闭</button></form>
    </dialog>
  </div>
</template>

<script lang="ts" setup>
import FamilyNode from './FamilyNode.vue';
import { computed, nextTick, ref, watch } from 'vue';
import { popupToast } from '@/common/utils';
import { layoutFamilyTree, NODE_WIDTH, NODE_HEIGHT, type TreeEdge } from './treeLayout';
import {
  generateFamily,
  regenerateMemberName,
  MAX_GENERATIONS,
  MAX_PER_GENDER,
  MAX_TOTAL_MEMBERS,
  type FamilyMember,
  type GenderCountRule,
  type GenerationCountRules,
} from './familyData';
import {
  exportFamilyImage,
  exportFamilyMermaid,
  exportFamilySvg,
  exportImageFileName,
  exportMermaidFileName,
  exportSvgFileName,
} from './familyExport';

const generations = ref(8);
const surname = ref('朱');
const generationChars = ref('高瞻祁见祐厚载翊常由');
const allowNonGeneration = ref(true);
/** 是否启用逐代人数规则；关闭时每代男女数量全部随机 */
const useGenerationRules = ref(false);

const roots = ref<FamilyMember[]>([]);
const total = ref(0);
const maxGeneration = ref(0);
const endedAt = ref<number | undefined>(undefined);
const selectedId = ref<string | null>(null);
const focusedBranchId = ref<string | null>(null);

const renameDialogRef = ref<HTMLDialogElement | null>(null);
const renameInputRef = ref<HTMLInputElement | null>(null);
const editingMember = ref<FamilyMember | null>(null);
const renameGivenName = ref('');
const deleteDialogRef = ref<HTMLDialogElement | null>(null);
const deletingMember = ref<FamilyMember | null>(null);
const previewDialogRef = ref<HTMLDialogElement | null>(null);
/** 导出进行中，避免重复点击 */
const exporting = ref(false);

/** 整棵树已使用的姓名，用于保证姓名唯一，隐藏分支也计入 */
let usedNames = new Set<string>();
/** 本次生成使用的字辈序列，单节点改名时保持一致 */
let treeChars: string[] = [];

const clampInt = (value: number, min: number, max: number): number => {
  const num = Number(value);
  const normalized = Number.isFinite(num) ? Math.trunc(num) : min;
  return Math.min(Math.max(normalized, min), max);
};

const createCountRule = (): GenderCountRule => ({ operator: 'random', value: 1 });
const createGenerationRules = (): GenerationCountRules => ({
  male: createCountRule(),
  female: createCountRule(),
});
const generationRules = ref<GenerationCountRules[]>([]);

// 输入代数后立即预生成对应数量的设置区域，并保留已有规则
watch(generations, value => {
  const count = clampInt(value, 2, MAX_GENERATIONS);
  generationRules.value = Array.from({ length: count }, (_, index) =>
    generationRules.value[index] ?? createGenerationRules());
}, { immediate: true });

const generationCharError = computed(() => {
  const chars = Array.from(generationChars.value.replace(/\s+/g, ''));
  const count = clampInt(generations.value, 2, MAX_GENERATIONS);
  return chars.length && chars.length < count
      ? `字辈数量不足：当前 ${chars.length} 个字，家谱为 ${count} 代，请补充字辈或减少代数。`
      : '';
});

/** 纵向树布局：按代分行，折叠或隐藏分支时自动重排 */
const layout = computed(() => layoutFamilyTree(roots.value));

/** 导出按钮下方的可见性提示，分别说明折叠、隐藏或两者同时存在 */
const exportVisibilityHint = computed(() => {
  const collapsed = layout.value.nodes.some(node =>
    !node.member.expanded && node.member.children.some(child => !child.branchHidden));
  const hidden = !!focusedBranchId.value;
  if (!collapsed && !hidden) return '';
  const description = collapsed && hidden ? '折叠分支和隐藏分支' : collapsed ? '折叠分支' : '隐藏分支';
  return `当前存在${description}，导出仅包含当前可见视图`;
});

/** 树画布横向滚动容器 */
const treeScrollRef = ref<HTMLElement | null>(null);

/** 将横向滚动定位到始祖，保证第一代始终处于可见区域中间 */
const centerTree = async () => {
  await nextTick();
  const scroller = treeScrollRef.value;
  const root = layout.value.roots[0];
  if (!scroller || !root) return;
  const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
  scroller.scrollLeft = Math.min(maxScroll, Math.max(0, root.x - scroller.clientWidth / 2));
};

// 生成、折叠、展开或切换分支后，自动重新定位到始祖
watch(layout, () => {
  void centerTree();
}, { flush: 'post' });

/** 全部成员索引，包括暂时隐藏的分支 */
const memberMap = computed(() => {
  const map = new Map<string, FamilyMember>();
  const walk = (member: FamilyMember) => {
    map.set(member.id, member);
    member.children.forEach(walk);
  };
  roots.value.forEach(walk);
  return map;
});

/** 选中成员到始祖的节点 id 集合 */
const selectedPathIds = computed(() => {
  const ids = new Set<string>();
  if (!selectedId.value) return ids;
  let current = memberMap.value.get(selectedId.value);
  while (current) {
    ids.add(current.id);
    current = current.fatherId ? memberMap.value.get(current.fatherId) : undefined;
  }
  return ids;
});

/** 判断某条连线是否在选中路径上 */
const isEdgeOnPath = (edge: TreeEdge) => selectedPathIds.value.has(edge.from.member.id)
    && selectedPathIds.value.has(edge.to.member.id);

/** 普通连线与高亮连线分开渲染，保证高亮路径始终在最上层 */
const normalEdges = computed(() => layout.value.edges.filter(edge => !isEdgeOnPath(edge)));
const highlightedEdges = computed(() => layout.value.edges.filter(edge => isEdgeOnPath(edge)));

/** 点击成员卡片：选中 / 取消选中 */
const selectMember = (member: FamilyMember) => {
  selectedId.value = selectedId.value === member.id ? null : member.id;
};

/** 当前家谱的男女数量，包含暂时隐藏的成员 */
const genderTotals = computed(() => {
  let male = 0;
  let female = 0;
  const walk = (member: FamilyMember) => {
    if (member.gender === 'male') male += 1;
    else female += 1;
    member.children.forEach(walk);
  };
  roots.value.forEach(walk);
  return { male, female };
});

/** 生成整棵家谱 */
const generate = () => {
  const cleanSurname = surname.value.replace(/\s+/g, '');
  if (!cleanSurname) {
    popupToast('请填写姓氏', { type: 'warning', duration: 2000 });
    return;
  }
  if (generationCharError.value) {
    popupToast(generationCharError.value, { type: 'error', duration: 3000 });
    return;
  }

  const count = clampInt(generations.value, 2, MAX_GENERATIONS);
  surname.value = cleanSurname;
  generations.value = count;
  // 关闭逐代指定时，所有代统一使用随机规则
  const rules = useGenerationRules.value
      ? generationRules.value
      : Array.from({ length: count }, createGenerationRules);
  try {
    const result = generateFamily({
      generations: count,
      surname: cleanSurname,
      generationChars: generationChars.value,
      generationRules: rules,
      allowNonGeneration: allowNonGeneration.value,
    });
    roots.value = result.roots;
    usedNames = result.usedNames;
    treeChars = result.generationChars;
    total.value = result.total;
    maxGeneration.value = result.maxGeneration;
    endedAt.value = result.endedAt;
    selectedId.value = null;
    focusedBranchId.value = null;
    popupToast(`已生成 ${result.total} 人、${result.maxGeneration} 代`, { type: 'success', duration: 1500 });
  } catch (e: any) {
    popupToast(e?.message ?? '生成家谱失败', { type: 'error', duration: 3000 });
  }
};

/** 全部展开 / 折叠 */
const setAllExpanded = (expanded: boolean) => {
  const walk = (member: FamilyMember) => {
    member.expanded = expanded;
    member.children.forEach(walk);
  };
  roots.value.forEach(walk);
};

/** 清空当前家谱，保留设置 */
const clearTree = () => {
  roots.value = [];
  usedNames.clear();
  treeChars = [];
  total.value = 0;
  maxGeneration.value = 0;
  endedAt.value = undefined;
  selectedId.value = null;
  focusedBranchId.value = null;
};

/** 导出当前可见视图 */
const exportFamily = async (format: 'png' | 'svg' | 'mermaid') => {
  if (exporting.value) return;
  exporting.value = true;
  const visibleCount = layout.value.nodes.length;
  const labels = {
    png: 'PNG 图片',
    svg: 'SVG 矢量图',
    mermaid: 'Mermaid 源码',
  } as const;
  const label = labels[format];

  try {
    if (format === 'png') {
      await exportFamilyImage(layout.value, exportImageFileName(surname.value, visibleCount));
    } else if (format === 'svg') {
      exportFamilySvg(layout.value, exportSvgFileName(surname.value, visibleCount));
    } else {
      exportFamilyMermaid(layout.value, exportMermaidFileName(surname.value, visibleCount));
    }
    popupToast(`已导出 ${label}`, { type: 'success', duration: 1500 });
  } catch (e: any) {
    popupToast(e?.message ?? `导出${label}失败`, { type: 'error', duration: 2500 });
  } finally {
    exporting.value = false;
  }
};

/** 打开整棵树的全局预览，由 SVG viewBox 自动缩放 */
const openPreview = () => {
  previewDialogRef.value?.showModal();
};

/** 打开换名弹窗，保留自动随机和手动输入两种方式 */
const openRenameDialog = (member: FamilyMember) => {
  editingMember.value = member;
  renameGivenName.value = member.givenName;
  renameDialogRef.value?.showModal();
  void nextTick(() => {
    renameInputRef.value?.focus();
    renameInputRef.value?.select();
  });
};

/** 单节点重新随机姓名 */
const randomizeName = () => {
  const member = editingMember.value;
  if (!member) return;
  const name = regenerateMemberName(member, usedNames, treeChars);
  if (!name) {
    popupToast('可用名字组合不足，无法生成新名字', { type: 'warning', duration: 2000 });
    return;
  }
  renameDialogRef.value?.close();
  popupToast(`已重新生成：${name}`, { type: 'success', duration: 1500 });
};

/** 手动保存名字，姓氏、性别、字辈等成员属性保持不变 */
const saveManualName = () => {
  const member = editingMember.value;
  if (!member) return;
  const givenName = renameGivenName.value.replace(/\s+/g, '');
  if (!givenName) {
    popupToast('请输入名字', { type: 'warning', duration: 2000 });
    return;
  }
  const name = member.surname + givenName;
  if (name !== member.name && usedNames.has(name)) {
    popupToast(`姓名“${name}”已存在，请更换`, { type: 'warning', duration: 2000 });
    return;
  }
  usedNames.delete(member.name);
  member.givenName = givenName;
  member.name = name;
  usedNames.add(name);
  renameDialogRef.value?.close();
  popupToast(`已修改为：${name}`, { type: 'success', duration: 1500 });
};

const collectSubtree = (member: FamilyMember): FamilyMember[] => [
  member,
  ...member.children.flatMap(collectSubtree),
];

const deleteTargetCount = computed(() => deletingMember.value ? collectSubtree(deletingMember.value).length : 0);

/** 删除前展示二次确认，明确目标及后代总数 */
const openDeleteDialog = (member: FamilyMember) => {
  deletingMember.value = member;
  deleteDialogRef.value?.showModal();
};

/** 恢复所有被暂时隐藏的分支 */
const showAllBranches = (notify = true) => {
  const hadHiddenBranches = !!focusedBranchId.value;
  const walk = (member: FamilyMember) => {
    member.branchHidden = false;
    member.children.forEach(walk);
  };
  roots.value.forEach(walk);
  focusedBranchId.value = null;
  if (notify && hadHiddenBranches) {
    popupToast('已显示全部分支', { type: 'success', duration: 1500 });
  }
};

/** 确认删除目标及其全部后代，并同步姓名集合、统计和选择状态 */
const confirmDelete = () => {
  const member = deletingMember.value;
  if (!member) return;
  const removed = collectSubtree(member);
  const removedIds = new Set(removed.map(item => item.id));

  if (member.fatherId) {
    const father = memberMap.value.get(member.fatherId);
    if (father) {
      const index = father.children.findIndex(child => child.id === member.id);
      if (index >= 0) father.children.splice(index, 1);
    }
  } else {
    roots.value = [];
  }

  removed.forEach(item => usedNames.delete(item.name));
  if (selectedId.value && removedIds.has(selectedId.value)) selectedId.value = null;
  showAllBranches(false);
  total.value = memberMap.value.size;
  maxGeneration.value = Array.from(memberMap.value.values())
      .reduce((max, item) => Math.max(max, item.generation), 0);
  endedAt.value = undefined;
  deleteDialogRef.value?.close();
  popupToast(`已删除 ${removed.length} 名成员`, { type: 'success', duration: 1800 });
};

const focusedMember = computed(() => focusedBranchId.value
    ? memberMap.value.get(focusedBranchId.value)
    : undefined);

/**
 * 查看分支：沿父链向上逐代隐藏直系路径之外的兄弟姐妹，
 * 使始祖到该成员只保留一条直系传播关系，该成员自身的后代正常显示。
 */
const focusBranch = (member: FamilyMember) => {
  if (!member.fatherId) {
    popupToast('始祖本身就是整棵家谱的起点，无需查看分支', { type: 'info', duration: 1800 });
    return;
  }

  showAllBranches(false);
  // 沿父链向上，逐代隐藏直系路径之外的兄弟姐妹
  let current: FamilyMember | undefined = member;
  while (current?.fatherId) {
    const father = memberMap.value.get(current.fatherId);
    if (!father) break;
    const onPathId = current.id;
    father.children.forEach(sibling => {
      if (sibling.id !== onPathId) sibling.branchHidden = true;
    });
    current = father;
  }
  // 目标成员自身展开，其后代按各自展开状态正常显示
  member.expanded = true;
  focusedBranchId.value = member.id;
};
</script>
