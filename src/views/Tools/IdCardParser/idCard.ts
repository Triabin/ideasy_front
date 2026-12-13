import { areaList } from '@vant/area-data';

const CHECK_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
const CHECK_CODES = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];

/** 公开标准示例，仅用于演示，不对应真实人员 */
export const EXAMPLE_ID = '11010519491231002X';

export interface ChineseIdInfo {
  id: string;
  addressCode: string;
  province: string;
  city: string;
  county: string;
  region: string;
  regionKnown: boolean;
  birthCode: string;
  birthday: string;
  age: number;
  sequenceCode: string;
  gender: '男' | '女';
  checkCode: string;
}

export type ChineseIdParseResult =
    | { ok: true; info: ChineseIdInfo }
    | { ok: false; error: string };

/** 允许输入时使用空格或短横线分组，末位 x 自动转为大写 */
export function normalizeChineseId(value: string): string {
  return value.trim().replace(/[\s-]/g, '').toUpperCase();
}

/** 按 GB 11643 的 ISO 7064:1983 MOD 11-2 规则计算第 18 位 */
export function calculateCheckCode(first17: string): string {
  const sum = [...first17].reduce((total, digit, index) => total + Number(digit) * CHECK_WEIGHTS[index], 0);
  return CHECK_CODES[sum % 11];
}

function resolveRegion(addressCode: string) {
  const province = areaList.province_list[`${addressCode.slice(0, 2)}0000`] ?? '';
  const city = areaList.city_list[`${addressCode.slice(0, 4)}00`] ?? '';
  const county = areaList.county_list[addressCode] ?? '';
  // 港澳居民居住证的地址码只到省级；普通居民身份证通常精确到区县级。
  const known = Boolean(county || (addressCode.endsWith('0000') && province));
  const parts = [province, city, county].filter((name, index, all) => name && name !== all[index - 1]);

  return {
    province,
    city,
    county,
    known,
    text: known ? parts.join(' ') : '未收录（可能是历史行政区划）'
  };
}

function isValidBirthday(year: number, month: number, day: number): boolean {
  if (year < 1800 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1
      && date.getUTCDate() === day;
}

/** 解析并校验 18 位中国居民身份证号码，所有计算均在本地进行 */
export function parseChineseId(rawValue: string, now: Date = new Date()): ChineseIdParseResult {
  const id = normalizeChineseId(rawValue);
  if (!id) return { ok: false, error: '请输入身份证号码' };
  if (id.length !== 18) return { ok: false, error: `身份证号码应为 18 位，当前为 ${id.length} 位` };
  if (!/^\d{17}[0-9X]$/.test(id)) {
    return { ok: false, error: '格式不正确：前 17 位应为数字，第 18 位应为数字或 X' };
  }

  const year = Number(id.slice(6, 10));
  const month = Number(id.slice(10, 12));
  const day = Number(id.slice(12, 14));
  if (!isValidBirthday(year, month, day)) {
    return { ok: false, error: '出生日期不合法，请检查第 7～14 位' };
  }

  const birthTime = Date.UTC(year, month - 1, day);
  const todayTime = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  if (birthTime > todayTime) return { ok: false, error: '出生日期不能晚于今天' };

  const expectedCheckCode = calculateCheckCode(id.slice(0, 17));
  if (id[17] !== expectedCheckCode) {
    return { ok: false, error: `校验码不正确，根据前 17 位计算，第 18 位应为 ${expectedCheckCode}` };
  }

  const addressCode = id.slice(0, 6);
  const region = resolveRegion(addressCode);
  let age = now.getFullYear() - year;
  if (month > now.getMonth() + 1 || (month === now.getMonth() + 1 && day > now.getDate())) age--;

  return {
    ok: true,
    info: {
      id,
      addressCode,
      province: region.province,
      city: region.city,
      county: region.county,
      region: region.text,
      regionKnown: region.known,
      birthCode: id.slice(6, 14),
      birthday: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      age,
      sequenceCode: id.slice(14, 17),
      gender: Number(id[16]) % 2 === 1 ? '男' : '女',
      checkCode: id[17]
    }
  };
}
