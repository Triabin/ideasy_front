/**
 * 纵向家谱树布局：按代分行，每代独立紧凑居中，避免深层后代把祖先挤得过散。
 */
import type { FamilyMember } from './familyData';

/** 节点卡片宽度 */
export const NODE_WIDTH = 208;
/** 节点卡片高度 */
export const NODE_HEIGHT = 96;
/** 相邻两代之间的基础垂直间距；横向通道较多时会自动加高 */
export const ROW_GAP = 64;
/** 同代相邻卡片的水平间距 */
export const SIBLING_GAP = 12;
/** 多棵根树之间的水平间距 */
export const ROOT_GAP = 24;
/** 画布四周留白 */
export const TREE_PADDING = 16;
/** 不同父节点的横向连线通道间距 */
const BUS_LANE_GAP = 10;
/** 横向通道与上下卡片之间的最小垂直留白 */
const BUS_VERTICAL_MARGIN = 12;

export interface LaidOutNode {
  member: FamilyMember;
  /** 卡片中心 x 坐标 */
  x: number;
  /** 卡片顶部 y 坐标 */
  y: number;
  children: LaidOutNode[];
}

export interface TreeEdge {
  from: LaidOutNode;
  to: LaidOutNode;
  /** SVG 路径（父节点底部中心 → 子节点顶部中心） */
  path: string;
}

export interface GenerationRow {
  generation: number;
  /** 该代卡片垂直中心 y 坐标，用于对齐左侧代际标签 */
  centerY: number;
}

export interface TreeLayout {
  roots: LaidOutNode[];
  /** 所有可见节点（扁平化） */
  nodes: LaidOutNode[];
  edges: TreeEdge[];
  rows: GenerationRow[];
  totalWidth: number;
  totalHeight: number;
  maxGeneration: number;
}

/** 构建节点及其可见后代（折叠的节点不包含后代） */
function buildNode(member: FamilyMember): LaidOutNode {
  const visibleChildren = member.children.filter(child => !child.branchHidden);
  return {
    member,
    x: 0,
    y: 0,
    children: member.expanded ? visibleChildren.map(buildNode) : [],
  };
}

/**
 * 每代以父亲为中心排列子女，各组只保证同代不重叠，最后统一居中。
 * 不再让整棵子树的宽度向上传递，因此深层人数增多时，祖先仍然靠在一起。
 */
function positionNodes(rootNodes: LaidOutNode[]) {
  if (!rootNodes.length) return;

  const rootsWidth = rootNodes.length * NODE_WIDTH + (rootNodes.length - 1) * ROOT_GAP;
  let rootLeft = -rootsWidth / 2;
  for (const root of rootNodes) {
    root.x = rootLeft + NODE_WIDTH / 2;
    rootLeft += NODE_WIDTH + ROOT_GAP;
  }

  let parents = rootNodes;
  while (parents.length) {
    const groups = parents.filter(parent => parent.children.length);
    if (!groups.length) break;

    const current: LaidOutNode[] = [];
    let nextLeft = -Infinity;
    for (const parent of groups) {
      const children = parent.children;
      const groupWidth = children.length * NODE_WIDTH + (children.length - 1) * SIBLING_GAP;
      let left = Math.max(parent.x - groupWidth / 2, nextLeft);
      for (const child of children) {
        child.x = left + NODE_WIDTH / 2;
        current.push(child);
        left += NODE_WIDTH + SIBLING_GAP;
      }
      nextLeft = left;
    }

    const minX = Math.min(...current.map(node => node.x)) - NODE_WIDTH / 2;
    const maxX = Math.max(...current.map(node => node.x)) + NODE_WIDTH / 2;
    const offset = -(minX + maxX) / 2;
    current.forEach(node => { node.x += offset; });
    parents = current;
  }
}

interface RowRouting {
  /** 当前代与下一代之间的垂直间距 */
  gap: number;
  /** 每个有子女的父节点所使用的横向通道高度（相对父卡片底部） */
  busOffsets: Map<LaidOutNode, number>;
  /** 父卡片底部的连接点 x 坐标，用于避开其他家庭的子节点竖线 */
  ports: Map<LaidOutNode, number>;
}

/**
 * 为一代父节点分配横向连线通道。
 * 横向范围重叠的不同父节点必须使用不同通道；范围不重叠时可复用同一高度。
 */
function routeRow(parents: LaidOutNode[]): RowRouting {
  const childOwners = parents.flatMap(parent =>
    parent.children.map(child => ({ parent, x: child.x })));
  const ports = new Map<LaidOutNode, number>();
  const portOffsets = [0, 24, -24, 48, -48, 72, -72];

  // 同代子节点至少相隔一个卡片宽度，因此这些候选点中必定有避开其他家庭竖线的位置
  for (const parent of parents) {
    if (!parent.children.length) continue;
    const port = portOffsets.map(offset => parent.x + offset).find(x =>
      childOwners.every(child => child.parent === parent || Math.abs(child.x - x) > 0.5))!;
    ports.set(parent, port);
  }

  const intervals = parents.filter(parent => parent.children.length).map(parent => ({
    parent,
    start: Math.min(ports.get(parent)!, ...parent.children.map(child => child.x)),
    end: Math.max(ports.get(parent)!, ...parent.children.map(child => child.x)),
  })).sort((a, b) => a.start - b.start || a.end - b.end);

  const laneEnds: number[] = [];
  const lanes = new Map<LaidOutNode, number>();
  for (const interval of intervals) {
    let lane = laneEnds.findIndex(end => end < interval.start - 0.5);
    if (lane < 0) {
      lane = laneEnds.length;
      laneEnds.push(-Infinity);
    }
    laneEnds[lane] = interval.end;
    lanes.set(interval.parent, lane);
  }

  const laneCount = Math.max(1, laneEnds.length);
  const gap = Math.max(ROW_GAP, BUS_VERTICAL_MARGIN * 2 + (laneCount - 1) * BUS_LANE_GAP);
  const firstOffset = (gap - (laneCount - 1) * BUS_LANE_GAP) / 2;
  const busOffsets = new Map<LaidOutNode, number>();
  lanes.forEach((lane, parent) => {
    busOffsets.set(parent, firstOffset + lane * BUS_LANE_GAP);
  });
  return { gap, busOffsets, ports };
}

/** 生成父节点到子节点的直角折线路径，拐角做少量圆角 */
function makeEdge(from: LaidOutNode, to: LaidOutNode, midY: number, fromX: number): TreeEdge {
  const fromY = from.y + NODE_HEIGHT;
  const toY = to.y;
  const dx = to.x - fromX;
  const distance = Math.abs(dx);

  let path: string;
  if (distance < 0.5) {
    path = `M ${fromX} ${fromY} V ${toY}`;
  } else {
    const direction = dx > 0 ? 1 : -1;
    const radius = Math.min(8, distance / 2, (toY - fromY) / 4);
    const afterCornerX = fromX + direction * radius;
    const beforeChildX = to.x - direction * radius;
    path = [
      `M ${fromX} ${fromY}`,
      `V ${midY - radius}`,
      `Q ${fromX} ${midY} ${afterCornerX} ${midY}`,
      `H ${beforeChildX}`,
      `Q ${to.x} ${midY} ${to.x} ${midY + radius}`,
      `V ${toY}`,
    ].join(' ');
  }

  return { from, to, path };
}

/** 计算整棵纵向树的布局 */
export function layoutFamilyTree(roots: FamilyMember[]): TreeLayout {
  const rootNodes = roots.map(buildNode);
  positionNodes(rootNodes);

  const nodes: LaidOutNode[] = [];
  const walk = (node: LaidOutNode) => {
    nodes.push(node);
    node.children.forEach(walk);
  };
  rootNodes.forEach(walk);

  // 以原点居中计算后统一平移到正坐标，保持画布四周留白一致
  const minX = nodes.length ? Math.min(...nodes.map(node => node.x - NODE_WIDTH / 2)) : 0;
  const maxX = nodes.length ? Math.max(...nodes.map(node => node.x + NODE_WIDTH / 2)) : 0;
  const offsetX = TREE_PADDING - minX;
  nodes.forEach(node => { node.x += offsetX; });

  // 按代确定纵向位置和连线通道；通道较多的一代会自动增加与下一代的间距
  const parentRows: LaidOutNode[][] = [];
  let currentRow = rootNodes;
  while (currentRow.length) {
    parentRows.push(currentRow);
    currentRow = currentRow.flatMap(parent => parent.children);
  }

  const rows: GenerationRow[] = [];
  const busYByParent = new Map<LaidOutNode, number>();
  const portXByParent = new Map<LaidOutNode, number>();
  let currentY = TREE_PADDING;
  parentRows.forEach((parents, index) => {
    parents.forEach(node => { node.y = currentY; });
    const routing = routeRow(parents);
    routing.busOffsets.forEach((offset, parent) => {
      busYByParent.set(parent, currentY + NODE_HEIGHT + offset);
    });
    routing.ports.forEach((x, parent) => {
      portXByParent.set(parent, x);
    });
    rows.push({
      generation: parents[0].member.generation,
      centerY: currentY + NODE_HEIGHT / 2,
    });
    currentY += NODE_HEIGHT;
    if (index < parentRows.length - 1) currentY += routing.gap;
  });

  const edges: TreeEdge[] = [];
  const connect = (node: LaidOutNode) => {
    for (const child of node.children) {
      edges.push(makeEdge(node, child, busYByParent.get(node)!, portXByParent.get(node)!));
      connect(child);
    }
  };
  rootNodes.forEach(connect);

  const maxGeneration = nodes.reduce((max, node) => Math.max(max, node.member.generation), 0);
  const totalHeight = parentRows.length ? currentY + TREE_PADDING : 0;

  return {
    roots: rootNodes,
    nodes,
    edges,
    rows,
    totalWidth: nodes.length ? maxX - minX + TREE_PADDING * 2 : 0,
    totalHeight,
    maxGeneration,
  };
}
