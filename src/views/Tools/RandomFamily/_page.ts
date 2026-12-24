import FamilyTree from '@/components/icons/FamilyTree.vue';

export default {
  title: '随机家谱',
  menuOrder: 36,
  hidden: false,
  icon: FamilyTree,
  tags: ['家谱', '族谱', '随机数据', '字辈', '姓氏', '辈分', '起名'],
  desc: '按代数、姓氏、字辈与各代男女数量规则随机生成父系家族树，生成后默认全部展开；支持路径高亮、展开 / 折叠、手动或自动换名、递归删除、查看指定分支，以及导出当前可见视图为 PNG、SVG 或 Mermaid。字辈按代依次取用且不循环。'
}
