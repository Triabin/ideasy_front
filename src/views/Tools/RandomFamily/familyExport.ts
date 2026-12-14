/**
 * 随机家谱导出：将当前可见的树布局绘制成 PNG 图片。
 */
import { NODE_HEIGHT, NODE_WIDTH, type TreeLayout } from './treeLayout';
import type { FamilyMember } from './familyData';

const MALE_COLOR = '#3b82f6';
const FEMALE_COLOR = '#ec4899';
const CARD_FONT = '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif';

const pad = (value: number): string => String(value).padStart(2, '0');

/** 生成导出文件名中的时间戳 */
const timestamp = (): string => {
  const now = new Date();
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
};

/** 圆角矩形路径 */
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/** 在画布上绘制一张成员卡片，样式与页面卡片保持一致 */
function drawCard(ctx: CanvasRenderingContext2D, member: FamilyMember, x: number, y: number) {
  const accent = member.gender === 'male' ? MALE_COLOR : FEMALE_COLOR;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  roundRect(ctx, x, y, NODE_WIDTH, NODE_HEIGHT, 11);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx, x, y, NODE_WIDTH, NODE_HEIGHT, 11);
  ctx.clip();
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, 3, NODE_HEIGHT);
  ctx.restore();

  roundRect(ctx, x + 0.5, y + 0.5, NODE_WIDTH - 1, NODE_HEIGHT - 1, 11);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 姓名
  ctx.fillStyle = '#0f172a';
  ctx.font = `600 14px ${CARD_FONT}`;
  ctx.textBaseline = 'alphabetic';
  const nameX = x + 12;
  const nameY = y + 27;
  ctx.fillText(member.name, nameX, nameY);
  const nameWidth = ctx.measureText(member.name).width;

  // 性别标签
  ctx.font = `10px ${CARD_FONT}`;
  const chipWidth = 24;
  const chipX = Math.min(nameX + nameWidth + 8, x + NODE_WIDTH - chipWidth - 10);
  roundRect(ctx, chipX, nameY - 12, chipWidth, 15, 4);
  ctx.fillStyle = member.gender === 'male' ? 'rgba(59, 130, 246, 0.16)' : 'rgba(236, 72, 153, 0.16)';
  ctx.fill();
  ctx.fillStyle = member.gender === 'male' ? '#1d4ed8' : '#be185d';
  ctx.fillText(member.gender === 'male' ? '男' : '女', chipX + 7, nameY - 1);

  // 字辈
  ctx.fillStyle = '#64748b';
  ctx.font = `10px ${CARD_FONT}`;
  const charText = member.usesGeneration && member.generationChar
      ? `字辈·${member.generationChar}`
      : member.generationChar ? '未用字辈' : '无字辈';
  ctx.fillText(charText, x + 12, y + 52);

  // 子女数量
  if (member.children.length) {
    const male = member.children.filter(child => child.gender === 'male').length;
    const text = `${male}子${member.children.length - male}女`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(text, x + NODE_WIDTH - 12 - ctx.measureText(text).width, y + 52);
  }
}

/** 下载画布为 PNG 文件 */
async function downloadCanvas(canvas: HTMLCanvasElement, fileName: string) {
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('导出图片失败');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  link.remove();
}

/** 画布单边像素上限，超大份家谱按比例缩小以保证导出成功 */
const MAX_CANVAS_SIDE = 16000;

/** 将当前可见的树布局绘制成 PNG 图片并下载 */
export async function exportFamilyImage(layout: TreeLayout, fileName: string): Promise<void> {
  if (!layout.nodes.length) throw new Error('暂无可导出的家谱');

  const preferred = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const scale = Math.max(0.05, Math.min(
      preferred,
      MAX_CANVAS_SIDE / Math.max(1, layout.totalWidth),
      MAX_CANVAS_SIDE / Math.max(1, layout.totalHeight),
  ));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(layout.totalWidth * scale);
  canvas.height = Math.ceil(layout.totalHeight * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('当前浏览器不支持导出图片');

  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, layout.totalWidth, layout.totalHeight);

  // 连线：复用布局计算的直角路径
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  layout.edges.forEach(edge => ctx.stroke(new Path2D(edge.path)));

  layout.nodes.forEach(node => drawCard(ctx, node.member, node.x - NODE_WIDTH / 2, node.y));

  await downloadCanvas(canvas, fileName);
}

/** 导出 PNG 图片，文件名带家谱规模与时间 */
export const exportImageFileName = (surname: string, total: number): string =>
  `${surname}氏家谱-${total}人-${timestamp()}.png`;
