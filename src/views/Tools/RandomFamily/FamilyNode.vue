<!-- 家谱节点卡片：由外层按代布局，卡片本身不递归 -->
<template>
  <div class="node-card bg-base-100"
       :class="[
         member.gender === 'male' ? 'node-card--male' : 'node-card--female',
         selected ? 'node-card--selected' : '',
         !selected && highlighted ? 'node-card--highlighted' : '',
       ]"
       :title="selected ? '再次点击取消高亮' : '点击高亮该成员到始祖的连线'"
       @click="emit('select', member)"
  >
    <button v-if="hasChildren"
            class="btn btn-ghost btn-xs btn-square shrink-0"
            :title="member.expanded ? '折叠后代' : '展开后代'"
            @click.stop="member.expanded = !member.expanded"
    >
      <span class="text-xs leading-none">{{ member.expanded ? '▾' : '▸' }}</span>
    </button>
    <span v-else class="inline-block w-5 shrink-0"></span>

    <div class="min-w-0 flex-1 flex flex-col gap-1">
      <div class="flex min-w-0 items-center gap-1.5">
        <span class="truncate text-sm font-semibold tracking-wider" :title="member.name">
          {{ member.name }}
        </span>
        <span class="badge badge-xs shrink-0 border-transparent"
              :class="member.gender === 'male' ? 'badge-soft badge-info' : 'badge-soft badge-secondary'"
        >
          {{ member.gender === 'male' ? '男' : '女' }}
        </span>
      </div>

      <div class="flex min-w-0 items-center gap-1">
        <span v-if="member.usesGeneration"
              class="badge badge-xs shrink-0 badge-soft badge-primary border-transparent"
              :title="`使用了字辈「${member.generationChar}」`"
        >字辈·{{ member.generationChar }}</span>
        <span v-else-if="member.generationChar"
              class="badge badge-xs shrink-0 badge-soft badge-warning border-transparent"
              :title="`本代字辈为「${member.generationChar}」，该成员未使用`"
        >未用字辈</span>
        <span v-else class="badge badge-xs shrink-0 badge-ghost">无字辈</span>

        <span v-if="hasChildren" class="truncate text-[10px] opacity-40">
          {{ childGenderCounts.male }}子{{ childGenderCounts.female }}女
        </span>
      </div>

      <div class="flex items-center justify-end gap-1 border-t border-base-300/60 pt-1">
        <button class="btn btn-ghost btn-xs px-1 text-[10px]" title="手动输入或自动重新生成姓名"
                @click.stop="emit('rename', member)">换名</button>
        <button class="btn btn-ghost btn-xs px-1 text-[10px]" title="仅保留始祖到此成员的直系关系，隐藏各代旁系兄弟姐妹"
                @click.stop="emit('focus', member)">查看分支</button>
        <button class="btn btn-ghost btn-xs px-1 text-[10px] text-error" title="删除该成员及其全部后代"
                @click.stop="emit('delete', member)">删除</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import type { FamilyMember } from './familyData';

defineOptions({ name: 'FamilyNode' });

const props = withDefaults(defineProps<{
  member: FamilyMember,
  /** 是否为当前选中的成员 */
  selected?: boolean,
  /** 是否位于选中成员到始祖的路径上 */
  highlighted?: boolean,
}>(), {
  selected: false,
  highlighted: false,
});

const emit = defineEmits<{
  (e: 'rename', member: FamilyMember): void,
  (e: 'focus', member: FamilyMember): void,
  (e: 'delete', member: FamilyMember): void,
  (e: 'select', member: FamilyMember): void,
}>();

const visibleChildren = computed(() => props.member.children.filter(child => !child.branchHidden));
const hasChildren = computed(() => visibleChildren.value.length > 0);

/** 子女中的儿子、女儿数量：统计全部子女，不受查看分支时的临时隐藏影响 */
const childGenderCounts = computed(() => {
  let male = 0;
  let female = 0;
  props.member.children.forEach(child => {
    if (child.gender === 'male') male += 1;
    else female += 1;
  });
  return { male, female };
});
</script>
<style lang="css" scoped>
.node-card {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 100%;
  height: 100%;
  padding: 0.4rem 0.5rem;
  border: 1px solid rgba(127, 127, 127, 0.25);
  border-left-width: 3px;
  border-radius: 0.7rem;
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.15s ease;
}

.node-card:hover {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);
}

.node-card--male {
  border-left-color: #3b82f6;
}

.node-card--female {
  border-left-color: #ec4899;
}

/* 选中成员到始祖路径上的卡片 */
.node-card--highlighted {
  outline: 2px solid var(--color-primary, #3b82f6);
  outline-offset: 1px;
}

/* 当前选中的成员 */
.node-card--selected {
  outline: 3px solid var(--color-primary, #3b82f6);
  outline-offset: 2px;
  box-shadow: 0 0 0 5px rgba(59, 130, 246, 0.18);
}
</style>
