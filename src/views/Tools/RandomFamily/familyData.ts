/**
 * 随机家谱生成：姓氏、字辈与父系家族树
 * 名用字库复用随机姓名模块，字辈按代依次取用。
 */
import { FEMALE_CHARS, MALE_CHARS, NEUTRAL_CHARS } from '../RandomName/nameData';

/** 家谱代数上限（避免生成过大的树导致页面卡顿） */
export const MAX_GENERATIONS = 20;
/** 每代男性 / 女性数量上限（古人多子，允许数百人） */
export const MAX_PER_GENDER = 500;
/** 单次生成的总人数上限，避免整棵树过大导致页面卡顿 */
export const MAX_TOTAL_MEMBERS = 3000;
/** 开启“不用字辈”后，单个成员跳过字辈的概率 */
export const NON_GENERATION_RATE = 0.03;

export type MemberGender = 'male' | 'female';

/** 人数条件：随机，或在 0 至上限的整数范围内比较 */
export type CountOperator = 'random' | '≥' | '>' | '=' | '<' | '≤';

export interface GenderCountRule {
  operator: CountOperator;
  value: number;
}

export interface GenerationCountRules {
  male: GenderCountRule;
  female: GenderCountRule;
}

/** 家谱中的一位成员 */
export interface FamilyMember {
  id: string;
  surname: string;
  givenName: string;
  /** 完整姓名 */
  name: string;
  gender: MemberGender;
  /** 第几代，从 1 开始 */
  generation: number;
  /** 本代对应的字辈用字（未设置字辈时为 undefined） */
  generationChar?: string;
  /** 该成员是否实际使用了字辈 */
  usesGeneration: boolean;
  /** 树形展示时是否展开后代 */
  expanded: boolean;
  /** 查看其他分支时，是否暂时隐藏该成员及其后代 */
  branchHidden: boolean;
  fatherId?: string;
  children: FamilyMember[];
}

/** 生成参数 */
export interface FamilyOptions {
  generations: number;
  surname: string;
  generationChars: string;
  /** 各代男女人数规则；第 1 代固定为一名男性，规则从第 2 代开始生效 */
  generationRules: GenerationCountRules[];
  /** 是否允许极少数成员不使用字辈 */
  allowNonGeneration: boolean;
}

/** 生成结果 */
export interface FamilyResult {
  roots: FamilyMember[];
  usedNames: Set<string>;
  /** 本次生成实际使用的字辈用字序列（用于单节点改名时保持一致） */
  generationChars: string[];
  total: number;
  maxGeneration: number;
  /** 因上一代没有男性而中断的代数（未中断时为 undefined） */
  endedAt?: number;
}

const clamp = (value: number, min: number, max: number): number => {
  const num = Number(value);
  const normalized = Number.isFinite(num) ? Math.trunc(num) : min;
  return Math.min(Math.max(normalized, min), max);
};

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

let memberSeq = 0;

/**
 * 生成一个不与其他成员重复的名字部分
 * @param surname             姓氏
 * @param gender              性别
 * @param generationChar      本代对应的字辈用字（未设置字辈时为 undefined）
 * @param usesGeneration      该成员是否实际使用了字辈
 * @param allGenerationChars  所有已使用的字辈用字（用于排除已用字）
 * @param usedNames           已使用的姓名（用于排除重复姓名）
 * @param excludeName         需要排除的姓名（单节点改名时避免生成原姓名）
 * @throws 字辈用字过多导致名用字池为空时抛出
 */
function makeGivenName(
    surname: string,
    gender: MemberGender,
    generationChar: string | undefined,
    usesGeneration: boolean,
    allGenerationChars: string[],
    usedNames: Set<string>,
    excludeName?: string,
): string {
  const basePool = gender === 'male'
      ? [...MALE_CHARS, ...NEUTRAL_CHARS]
      : [...FEMALE_CHARS, ...NEUTRAL_CHARS];
  // 与随机姓名模块一致：全部字辈用字都不会再出现在名字其余部分
  const pool = basePool.filter(c => !allGenerationChars.includes(c));
  if (!pool.length) {
    throw new Error('字辈用字过多，可用名用字不足，请减少字辈用字');
  }

  const build = (): string => {
    let given = usesGeneration && generationChar ? generationChar : '';
    // 使用字辈时固定为“字辈 + 一个名用字”
    const len = usesGeneration ? 2 : (Math.random() < 0.75 ? 2 : 1);
    while (given.length < len) {
      const c = pick(pool);
      if (!given.includes(c)) given += c;
    }
    return given;
  };

  for (let attempt = 0; attempt < 500; attempt++) {
    const given = build();
    const name = surname + given;
    if (!usedNames.has(name) && name !== excludeName) return given;
  }
  // 字库组合有限时兜底：允许重名，避免整棵树生成失败
  return build();
}

/** 按单个性别的人数规则取值，并拒绝无效或不可满足的条件 */
function resolveGenderCount(rule: GenderCountRule, label: string): number {
  if (rule.operator === 'random') return 1 + Math.floor(Math.random() * 3);

  if (typeof rule.value !== 'number' || !Number.isInteger(rule.value)
      || rule.value < 0 || rule.value > MAX_PER_GENDER) {
    throw new Error(`${label}人数请填写 0-${MAX_PER_GENDER} 之间的整数`);
  }

  let min = 0;
  let max = MAX_PER_GENDER;
  switch (rule.operator) {
    case '≥': min = rule.value; break;
    case '>': min = rule.value + 1; break;
    case '=': min = rule.value; max = rule.value; break;
    case '<': max = rule.value - 1; break;
    case '≤': max = rule.value; break;
  }
  if (min > max) {
    throw new Error(`${label}人数条件“${rule.operator}${rule.value}”在 0-${MAX_PER_GENDER} 范围内无法满足`);
  }
  return min + Math.floor(Math.random() * (max - min + 1));
}

/**
 * 生成一棵随机家谱
 * 第 1 代固定为 1 位男性始祖；第 2 代起按各代男女规则生成，并挂接到上一代男性。
 * 生成后默认全部展开。
 */
export function generateFamily(options: FamilyOptions): FamilyResult {
  const surname = options.surname.replace(/\s+/g, '');
  const generations = clamp(options.generations, 2, MAX_GENERATIONS);
  const generationChars = Array.from((options.generationChars ?? '').replace(/\s+/g, ''));
  if (generationChars.length && generationChars.length < generations) {
    throw new Error(`字辈数量不足：当前 ${generationChars.length} 个字，家谱为 ${generations} 代，请补充字辈或减少代数`);
  }
  if (options.generationRules.length < generations) {
    throw new Error('各代人数设置不完整，请检查后再生成');
  }

  const usedNames = new Set<string>();
  const allByGeneration: FamilyMember[][] = [];

  const makeMember = (generation: number, gender: MemberGender, father?: FamilyMember): FamilyMember => {
    const generationChar = generationChars.length
        ? generationChars[generation - 1]
        : undefined;
    // 始祖固定使用字辈；其余成员在开启“不用字辈”时按极低概率跳过
    const usesGeneration = !!generationChar
        && (generation === 1
            || !options.allowNonGeneration
            || Math.random() >= NON_GENERATION_RATE);
    const givenName = makeGivenName(
        surname,
        gender,
        generationChar,
        usesGeneration,
        generationChars,
        usedNames,
    );
    const member: FamilyMember = {
      id: `m${++memberSeq}`,
      surname,
      givenName,
      name: surname + givenName,
      gender,
      generation,
      generationChar,
      usesGeneration,
      // 生成后默认全部展开，便于直接查看完整家谱
      expanded: true,
      branchHidden: false,
      fatherId: father?.id,
      children: [],
    };
    usedNames.add(member.name);
    father?.children.push(member);
    return member;
  };

  const root = makeMember(1, 'male');
  allByGeneration.push([root]);

  // 先按规则确定各代人数，再校验总人数，避免生成到一半才失败
  const plannedCounts: Array<{ male: number, female: number }> = [];
  let plannedTotal = 1;
  for (let generation = 2; generation <= generations; generation++) {
    const rules = options.generationRules[generation - 1];
    const male = resolveGenderCount(rules.male, `第 ${generation} 代男性`);
    const female = resolveGenderCount(rules.female, `第 ${generation} 代女性`);
    plannedCounts.push({ male, female });
    plannedTotal += male + female;
  }
  if (plannedTotal > MAX_TOTAL_MEMBERS) {
    throw new Error(`按当前设置将生成 ${plannedTotal} 人，超过总人数上限 ${MAX_TOTAL_MEMBERS} 人，请调小各代人数`);
  }

  let endedAt: number | undefined;
  for (let generation = 2; generation <= generations; generation++) {
    const previousMales = allByGeneration[generation - 2].filter(m => m.gender === 'male');
    const { male: maleCount, female: femaleCount } = plannedCounts[generation - 2];
    const childrenCount = maleCount + femaleCount;
    if (!previousMales.length || childrenCount === 0) {
      endedAt = generation;
      break;
    }

    const current: FamilyMember[] = [];
    for (let i = 0; i < childrenCount; i++) {
      const gender: MemberGender = i < maleCount ? 'male' : 'female';
      // 子女轮流挂接到上一代男性，尽量均匀分布
      const father = previousMales[i % previousMales.length];
      current.push(makeMember(generation, gender, father));
    }
    allByGeneration.push(current);
  }

  const total = allByGeneration.reduce((sum, members) => sum + members.length, 0);
  return {
    roots: [root],
    usedNames,
    generationChars,
    total,
    maxGeneration: allByGeneration.length,
    endedAt,
  };
}

/**
 * 为单个成员重新生成姓名，保留其姓氏、性别、字辈及是否使用字辈的设定
 * @returns 新姓名；无法生成时返回 null
 */
export function regenerateMemberName(
    member: FamilyMember,
    usedNames: Set<string>,
    generationChars: string[],
): string | null {
  const oldName = member.name;
  usedNames.delete(oldName);
  try {
    const givenName = makeGivenName(
        member.surname,
        member.gender,
        member.generationChar,
        member.usesGeneration,
        generationChars,
        usedNames,
        oldName,
    );
    member.givenName = givenName;
    member.name = member.surname + givenName;
    usedNames.add(member.name);
    return member.name;
  } catch {
    usedNames.add(oldName);
    return null;
  }
}
