/**
 * 随机姓名生成：基于 cnname 姓名库生成姓名；名用字库供随机家谱模块复用
 */
import { getName, parseName } from 'cnname';

/** 男性名字常用字 */
export const MALE_CHARS = [
  '伟', '强', '磊', '军', '洋', '勇', '杰', '涛', '明', '辉', '鹏', '斌', '宇', '浩', '凯',
  '健', '俊', '帆', '帅', '旭', '波', '刚', '毅', '建', '志', '成', '天', '泽', '轩', '晨',
  '博', '然', '豪', '睿', '哲', '恒', '霖', '峰', '阳', '鸣', '骏', '宸', '铭', '锐', '楠',
  '柏', '松', '岩', '川', '洲', '航', '昊', '翔', '麟', '威', '汉', '江', '岳', '琦', '栋',
];

/** 女性名字常用字 */
export const FEMALE_CHARS = [
  '芳', '娜', '敏', '静', '丽', '婷', '雪', '慧', '琳', '倩', '颖', '萍', '洁', '璐', '瑶',
  '薇', '欣', '怡', '悦', '妍', '珊', '蕾', '菲', '婉', '彤', '佳', '琪', '淑', '惠', '珠',
  '翠', '雅', '芝', '兰', '凤', '秀', '娟', '英', '玉', '红', '玲', '芬', '燕', '彩', '春',
  '菊', '月', '莹', '晗', '熙', '柔', '璇', '姝', '淼', '筠', '汐', '诗', '语', '梦', '晴',
];

/** 中性名字常用字 */
export const NEUTRAL_CHARS = [
  '子', '一', '之', '亦', '安', '乐', '宁', '瑞', '嘉', '可', '沐', '文', '景', '希', '言',
  '和', '千', '奕', '允', '元', '思', '雨', '辰', '星',
];

/** 性别选项：any 表示不限（生成时随机指派男/女） */
export type Gender = 'any' | 'male' | 'female';
/** 姓氏类型：单姓 / 复姓 / 随机混合 / 自定义 */
export type SurnameMode = 'single' | 'compound' | 'mix' | 'custom';

/** 生成结果 */
export type GenName = {
  /** 完整姓名 */
  name: string;
  /** 生成时实际指派的性别（any 会被随机指派） */
  gender: 'male' | 'female';
  /** 是否复姓 */
  compound: boolean;
  /** 实际使用的字辈用字（未开启字辈时为 undefined） */
  generation?: string;
};

/** 生成选项 */
export type NameOptions = {
  /** 性别倾向，any 时按 50/50 随机 */
  gender: Gender;
  /** 名字字数（1 或 2），random 时不指定、由姓名库自行决定；开启字辈时忽略该选项、固定为 2 */
  givenLen: number | 'random';
  /** 姓氏类型，mix 时约 12% 概率复姓 */
  surnameMode: SurnameMode;
  /** 自定义姓氏（surnameMode 为 custom 时生效，单字或多字均可） */
  customSurname?: string;
  /**
   * 字辈用字：一个或多个字，每个字为一个字辈、生成时随机取用；空串视为未开启。
   * 开启后所有姓名必用字辈，且这些字（含未被抽中的其他辈分用字）绝不会再出现在名字其余部分。
   */
  generationChars?: string;
};

/** 随机混合模式下出现复姓的概率 */
const COMPOUND_RATE = 0.12;
/** 其他字辈用字仍出现在名字中时的重试次数上限 */
const GENERATION_RETRY = 20;

/** cnname 未导出配置类型，这里按其 Options 结构声明所需字段 */
type CnNameOptions = {
  count: number;
  gender: 'male' | 'female';
  surname?: string;
  surnameType?: 'single' | 'compound';
  givenNameLength?: number;
  givenNameStartsWith?: string;
};

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/**
 * 生成一个随机中文姓名
 * @param opts {NameOptions} 生成选项
 * @throws {Error} 自定义姓氏模式下未填写姓氏时抛出
 */
export function randomName(opts: NameOptions): GenName {
  const gender = opts.gender === 'any' ? (Math.random() < 0.5 ? 'male' : 'female') : opts.gender;
  const cn: CnNameOptions = { count: 1, gender };

  // 姓氏：自定义姓氏优先，其次按单姓 / 复姓 / 随机（随机时约 12% 复姓）
  if (opts.surnameMode === 'custom') {
    const surname = (opts.customSurname ?? '').trim();
    if (!surname) throw new Error('请先填写自定义姓氏');
    cn.surname = surname;
  } else if (opts.surnameMode === 'mix') {
    cn.surnameType = Math.random() < COMPOUND_RATE ? 'compound' : 'single';
  } else {
    cn.surnameType = opts.surnameMode;
  }

  // 字辈：输入多个字（每个字为一个字辈）时随机取一置于名首；字辈绝不单独成名，故名固定两字
  const genChars = Array.from((opts.generationChars ?? '').trim());
  const generation = genChars.length > 0 ? pick(genChars) : undefined;
  if (generation) {
    cn.givenNameStartsWith = generation;
    cn.givenNameLength = 2;
  } else if (opts.givenLen !== 'random') {
    cn.givenNameLength = opts.givenLen;
  }

  let detail = parseName(getName(cn)[0]);
  if (generation) {
    // cnname 不支持排除用字：名字其余部分若出现其他字辈用字则重试
    for (let i = 0; i < GENERATION_RETRY; i++) {
      const rest = Array.from(detail.givenName.slice(generation.length));
      if (!rest.some(c => genChars.includes(c))) break;
      detail = parseName(getName(cn)[0]);
    }
  }

  return { name: detail.fullName, gender, compound: detail.isCompoundSurname, generation };
}
