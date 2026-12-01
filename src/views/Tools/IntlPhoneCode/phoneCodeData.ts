/**
 * 国际电话区号速查数据
 * 依据国际电信联盟 ITU-T E.164《国际公共电信编号计划》的区号分配整理，
 * 收录 240 余个国家/地区及国际免费电话、卫星电话等国际电话服务。
 * 说明：NANP（北美编号计划）成员共用区号 1，靠三位地区码区分；
 * 皇家属地、海外领地等与所属国共用区号，靠附加前缀区分。
 */

/** 国际电话区号条目 */
export type PhoneCodeItem = {
  /** ITU 分配的国际电话区号（纯数字，不含 + 号）；NANP 成员均为 1 */
  code: string;
  /** 中文名称 */
  zh: string;
  /** 英文名称 */
  en: string;
  /** ISO 3166-1 alpha-2 代码（用于国旗与搜索）；国际电话服务无此字段 */
  iso?: string;
  /** 区号内的附加前缀（NANP 地区码、属地本地码等），多个用 / 分隔 */
  area?: string;
  /** 是否常用国家/地区 */
  common?: boolean;
  /** 备注（共用区号、拨号说明等） */
  note?: string;
  /** 是否为国际电话服务（免费电话、卫星电话等，不对应具体国家/地区） */
  service?: boolean;
};

/** ITU 区号分区（按区号首位数字划分，3、4 区同为欧洲故合并展示） */
export type Zone = {
  /** 筛选键 */
  key: string;
  /** 覆盖的区号首位数字 */
  digits: string[];
  /** 分区中文名 */
  zh: string;
  /** 分区概述 */
  summary: string;
  /** 徽标类名（必须写全，否则构建时不会被打进样式包） */
  badge: string;
  /** 选中时的边框类名 */
  activeBorder: string;
};

/** 分区元信息 */
export const ZONES: Zone[] = [
  {
    key: '1', digits: ['1'], zh: '北美与加勒比',
    summary: '美加及加勒比各国共用 +1，靠三位地区码区分',
    badge: 'badge-info', activeBorder: 'border-info'
  },
  {
    key: '2', digits: ['2'], zh: '非洲',
    summary: '非洲各国及大西洋岛屿，含格陵兰、法罗群岛等',
    badge: 'badge-success', activeBorder: 'border-success'
  },
  {
    key: '34', digits: ['3', '4'], zh: '欧洲',
    summary: '西欧至东欧各国，含皇家属地与北欧自治领地',
    badge: 'badge-primary', activeBorder: 'border-primary'
  },
  {
    key: '5', digits: ['5'], zh: '拉美与加勒比',
    summary: '中南美洲各国及法属、荷属加勒比海外领地',
    badge: 'badge-warning', activeBorder: 'border-warning'
  },
  {
    key: '6', digits: ['6'], zh: '东南亚与大洋洲',
    summary: '东南亚各国与澳新及太平洋岛国',
    badge: 'badge-accent', activeBorder: 'border-accent'
  },
  {
    key: '7', digits: ['7'], zh: '俄罗斯与哈萨克斯坦',
    summary: '两国共用 +7，靠号段区分',
    badge: 'badge-secondary', activeBorder: 'border-secondary'
  },
  {
    key: '8', digits: ['8'], zh: '东亚',
    summary: '中日韩等东亚、东南亚国家及国际卫星/免费电话服务',
    badge: 'badge-error', activeBorder: 'border-error'
  },
  {
    key: '9', digits: ['9'], zh: '西亚·南亚·中亚',
    summary: '印度、土耳其、伊朗、阿联酋等南亚中亚中东国家',
    badge: 'badge-neutral', activeBorder: 'border-neutral'
  },
];

/** 全量区号数据（按分区 → 区号 → 附加前缀排序） */
export const ITEMS: PhoneCodeItem[] = [
  // ─── 1 区：北美编号计划（NANP），共用 +1 ───────────────────────────
  { code: '1', zh: '美国', en: 'United States', iso: 'US', common: true, note: '+1 由 NANP 各成员共用，靠三位地区码区分' },
  { code: '1', zh: '加拿大', en: 'Canada', iso: 'CA', common: true },
  { code: '1', zh: '美属萨摩亚', en: 'American Samoa', iso: 'AS', area: '684' },
  { code: '1', zh: '安圭拉', en: 'Anguilla', iso: 'AI', area: '264' },
  { code: '1', zh: '安提瓜和巴布达', en: 'Antigua and Barbuda', iso: 'AG', area: '268' },
  { code: '1', zh: '巴哈马', en: 'Bahamas', iso: 'BS', area: '242' },
  { code: '1', zh: '巴巴多斯', en: 'Barbados', iso: 'BB', area: '246' },
  { code: '1', zh: '百慕大', en: 'Bermuda', iso: 'BM', area: '441' },
  { code: '1', zh: '英属维尔京群岛', en: 'British Virgin Islands', iso: 'VG', area: '284' },
  { code: '1', zh: '开曼群岛', en: 'Cayman Islands', iso: 'KY', area: '345' },
  { code: '1', zh: '多米尼克', en: 'Dominica', iso: 'DM', area: '767', note: '与多米尼加共和国（+1 809 等）不是同一国家' },
  { code: '1', zh: '多米尼加共和国', en: 'Dominican Republic', iso: 'DO', area: '809/829/849' },
  { code: '1', zh: '格林纳达', en: 'Grenada', iso: 'GD', area: '473' },
  { code: '1', zh: '关岛', en: 'Guam', iso: 'GU', area: '671' },
  { code: '1', zh: '牙买加', en: 'Jamaica', iso: 'JM', area: '876/658' },
  { code: '1', zh: '蒙特塞拉特', en: 'Montserrat', iso: 'MS', area: '664' },
  { code: '1', zh: '北马里亚纳群岛', en: 'Northern Mariana Islands', iso: 'MP', area: '670' },
  { code: '1', zh: '波多黎各', en: 'Puerto Rico', iso: 'PR', area: '787/939' },
  { code: '1', zh: '圣基茨和尼维斯', en: 'Saint Kitts and Nevis', iso: 'KN', area: '869' },
  { code: '1', zh: '圣卢西亚', en: 'Saint Lucia', iso: 'LC', area: '758' },
  { code: '1', zh: '圣文森特和格林纳丁斯', en: 'Saint Vincent and the Grenadines', iso: 'VC', area: '784' },
  { code: '1', zh: '荷属圣马丁', en: 'Sint Maarten', iso: 'SX', area: '721', note: '法属圣马丁使用 +590' },
  { code: '1', zh: '特立尼达和多巴哥', en: 'Trinidad and Tobago', iso: 'TT', area: '868' },
  { code: '1', zh: '特克斯和凯科斯群岛', en: 'Turks and Caicos Islands', iso: 'TC', area: '649' },
  { code: '1', zh: '美属维尔京群岛', en: 'U.S. Virgin Islands', iso: 'VI', area: '340' },

  // ─── 2 区：非洲 ──────────────────────────────────────────────
  { code: '20', zh: '埃及', en: 'Egypt', iso: 'EG', common: true },
  { code: '27', zh: '南非', en: 'South Africa', iso: 'ZA' },
  { code: '211', zh: '南苏丹', en: 'South Sudan', iso: 'SS' },
  { code: '212', zh: '摩洛哥', en: 'Morocco', iso: 'MA' },
  { code: '212', zh: '西撒哈拉', en: 'Western Sahara', iso: 'EH', note: '与摩洛哥共用 +212' },
  { code: '213', zh: '阿尔及利亚', en: 'Algeria', iso: 'DZ' },
  { code: '216', zh: '突尼斯', en: 'Tunisia', iso: 'TN' },
  { code: '218', zh: '利比亚', en: 'Libya', iso: 'LY' },
  { code: '220', zh: '冈比亚', en: 'Gambia', iso: 'GM' },
  { code: '221', zh: '塞内加尔', en: 'Senegal', iso: 'SN' },
  { code: '222', zh: '毛里塔尼亚', en: 'Mauritania', iso: 'MR' },
  { code: '223', zh: '马里', en: 'Mali', iso: 'ML' },
  { code: '224', zh: '几内亚', en: 'Guinea', iso: 'GN' },
  { code: '225', zh: '科特迪瓦', en: "Côte d'Ivoire", iso: 'CI' },
  { code: '226', zh: '布基纳法索', en: 'Burkina Faso', iso: 'BF' },
  { code: '227', zh: '尼日尔', en: 'Niger', iso: 'NE' },
  { code: '228', zh: '多哥', en: 'Togo', iso: 'TG' },
  { code: '229', zh: '贝宁', en: 'Benin', iso: 'BJ' },
  { code: '230', zh: '毛里求斯', en: 'Mauritius', iso: 'MU' },
  { code: '231', zh: '利比里亚', en: 'Liberia', iso: 'LR' },
  { code: '232', zh: '塞拉利昂', en: 'Sierra Leone', iso: 'SL' },
  { code: '233', zh: '加纳', en: 'Ghana', iso: 'GH' },
  { code: '234', zh: '尼日利亚', en: 'Nigeria', iso: 'NG' },
  { code: '235', zh: '乍得', en: 'Chad', iso: 'TD' },
  { code: '236', zh: '中非共和国', en: 'Central African Republic', iso: 'CF' },
  { code: '237', zh: '喀麦隆', en: 'Cameroon', iso: 'CM' },
  { code: '238', zh: '佛得角', en: 'Cape Verde', iso: 'CV' },
  { code: '239', zh: '圣多美和普林西比', en: 'São Tomé and Príncipe', iso: 'ST' },
  { code: '240', zh: '赤道几内亚', en: 'Equatorial Guinea', iso: 'GQ' },
  { code: '241', zh: '加蓬', en: 'Gabon', iso: 'GA' },
  { code: '242', zh: '刚果（布）', en: 'Republic of the Congo', iso: 'CG' },
  { code: '243', zh: '刚果（金）', en: 'Democratic Republic of the Congo', iso: 'CD' },
  { code: '244', zh: '安哥拉', en: 'Angola', iso: 'AO' },
  { code: '245', zh: '几内亚比绍', en: 'Guinea-Bissau', iso: 'GW' },
  { code: '246', zh: '英属印度洋领地', en: 'British Indian Ocean Territory', iso: 'IO', note: '即迪戈加西亚' },
  { code: '247', zh: '阿森松岛', en: 'Ascension Island', iso: 'AC' },
  { code: '248', zh: '塞舌尔', en: 'Seychelles', iso: 'SC' },
  { code: '249', zh: '苏丹', en: 'Sudan', iso: 'SD' },
  { code: '250', zh: '卢旺达', en: 'Rwanda', iso: 'RW' },
  { code: '251', zh: '埃塞俄比亚', en: 'Ethiopia', iso: 'ET' },
  { code: '252', zh: '索马里', en: 'Somalia', iso: 'SO' },
  { code: '253', zh: '吉布提', en: 'Djibouti', iso: 'DJ' },
  { code: '254', zh: '肯尼亚', en: 'Kenya', iso: 'KE' },
  { code: '255', zh: '坦桑尼亚', en: 'Tanzania', iso: 'TZ' },
  { code: '256', zh: '乌干达', en: 'Uganda', iso: 'UG' },
  { code: '257', zh: '布隆迪', en: 'Burundi', iso: 'BI' },
  { code: '258', zh: '莫桑比克', en: 'Mozambique', iso: 'MZ' },
  { code: '260', zh: '赞比亚', en: 'Zambia', iso: 'ZM' },
  { code: '261', zh: '马达加斯加', en: 'Madagascar', iso: 'MG' },
  { code: '262', zh: '留尼汪', en: 'Réunion', iso: 'RE', note: '法国海外省' },
  { code: '262', zh: '马约特', en: 'Mayotte', iso: 'YT', note: '法国海外省，与留尼汪共用 +262' },
  { code: '263', zh: '津巴布韦', en: 'Zimbabwe', iso: 'ZW' },
  { code: '264', zh: '纳米比亚', en: 'Namibia', iso: 'NA' },
  { code: '265', zh: '马拉维', en: 'Malawi', iso: 'MW' },
  { code: '266', zh: '莱索托', en: 'Lesotho', iso: 'LS' },
  { code: '267', zh: '博茨瓦纳', en: 'Botswana', iso: 'BW' },
  { code: '268', zh: '斯威士兰', en: 'Eswatini', iso: 'SZ' },
  { code: '269', zh: '科摩罗', en: 'Comoros', iso: 'KM' },
  { code: '290', zh: '圣赫勒拿和特里斯坦-达库尼亚', en: 'Saint Helena and Tristan da Cunha', iso: 'SH' },
  { code: '291', zh: '厄立特里亚', en: 'Eritrea', iso: 'ER' },
  { code: '297', zh: '阿鲁巴', en: 'Aruba', iso: 'AW', note: '荷兰王国构成国，位于加勒比海' },
  { code: '298', zh: '法罗群岛', en: 'Faroe Islands', iso: 'FO', note: '丹麦自治领地，位于北大西洋' },
  { code: '299', zh: '格陵兰', en: 'Greenland', iso: 'GL', note: '丹麦自治领地，位于北美洲' },

  // ─── 3、4 区：欧洲 ───────────────────────────────────────────
  { code: '30', zh: '希腊', en: 'Greece', iso: 'GR' },
  { code: '31', zh: '荷兰', en: 'Netherlands', iso: 'NL' },
  { code: '32', zh: '比利时', en: 'Belgium', iso: 'BE' },
  { code: '33', zh: '法国', en: 'France', iso: 'FR', common: true },
  { code: '34', zh: '西班牙', en: 'Spain', iso: 'ES', common: true },
  { code: '36', zh: '匈牙利', en: 'Hungary', iso: 'HU' },
  { code: '39', zh: '意大利', en: 'Italy', iso: 'IT', common: true },
  { code: '39', zh: '梵蒂冈', en: 'Vatican City', iso: 'VA', note: '实际使用意大利 +39（06 698 前缀）；+379 已分配但未启用' },
  { code: '40', zh: '罗马尼亚', en: 'Romania', iso: 'RO' },
  { code: '41', zh: '瑞士', en: 'Switzerland', iso: 'CH' },
  { code: '43', zh: '奥地利', en: 'Austria', iso: 'AT' },
  { code: '44', zh: '英国', en: 'United Kingdom', iso: 'GB', common: true },
  { code: '44', zh: '马恩岛', en: 'Isle of Man', iso: 'IM', area: '1624', note: '英国皇家属地，与英国共用 +44' },
  { code: '44', zh: '泽西岛', en: 'Jersey', iso: 'JE', area: '1534', note: '英国皇家属地，与英国共用 +44' },
  { code: '44', zh: '根西岛', en: 'Guernsey', iso: 'GG', area: '1481', note: '英国皇家属地，与英国共用 +44' },
  { code: '45', zh: '丹麦', en: 'Denmark', iso: 'DK' },
  { code: '46', zh: '瑞典', en: 'Sweden', iso: 'SE' },
  { code: '47', zh: '挪威', en: 'Norway', iso: 'NO' },
  { code: '47', zh: '斯瓦尔巴和扬马延', en: 'Svalbard and Jan Mayen', iso: 'SJ', area: '79', note: '挪威属地，与挪威共用 +47' },
  { code: '48', zh: '波兰', en: 'Poland', iso: 'PL' },
  { code: '49', zh: '德国', en: 'Germany', iso: 'DE', common: true },
  { code: '350', zh: '直布罗陀', en: 'Gibraltar', iso: 'GI', note: '英国海外领地' },
  { code: '351', zh: '葡萄牙', en: 'Portugal', iso: 'PT' },
  { code: '352', zh: '卢森堡', en: 'Luxembourg', iso: 'LU' },
  { code: '353', zh: '爱尔兰', en: 'Ireland', iso: 'IE' },
  { code: '354', zh: '冰岛', en: 'Iceland', iso: 'IS' },
  { code: '355', zh: '阿尔巴尼亚', en: 'Albania', iso: 'AL' },
  { code: '356', zh: '马耳他', en: 'Malta', iso: 'MT' },
  { code: '357', zh: '塞浦路斯', en: 'Cyprus', iso: 'CY', note: '北塞浦路斯使用 +90 392' },
  { code: '358', zh: '芬兰', en: 'Finland', iso: 'FI' },
  { code: '358', zh: '奥兰群岛', en: 'Åland Islands', iso: 'AX', area: '18', note: '芬兰自治区，与芬兰共用 +358' },
  { code: '359', zh: '保加利亚', en: 'Bulgaria', iso: 'BG' },
  { code: '370', zh: '立陶宛', en: 'Lithuania', iso: 'LT' },
  { code: '371', zh: '拉脱维亚', en: 'Latvia', iso: 'LV' },
  { code: '372', zh: '爱沙尼亚', en: 'Estonia', iso: 'EE' },
  { code: '373', zh: '摩尔多瓦', en: 'Moldova', iso: 'MD' },
  { code: '374', zh: '亚美尼亚', en: 'Armenia', iso: 'AM' },
  { code: '375', zh: '白俄罗斯', en: 'Belarus', iso: 'BY' },
  { code: '376', zh: '安道尔', en: 'Andorra', iso: 'AD' },
  { code: '377', zh: '摩纳哥', en: 'Monaco', iso: 'MC' },
  { code: '378', zh: '圣马力诺', en: 'San Marino', iso: 'SM' },
  { code: '380', zh: '乌克兰', en: 'Ukraine', iso: 'UA' },
  { code: '381', zh: '塞尔维亚', en: 'Serbia', iso: 'RS' },
  { code: '382', zh: '黑山', en: 'Montenegro', iso: 'ME' },
  { code: '383', zh: '科索沃', en: 'Kosovo', iso: 'XK', note: 'ITU 分配 +383，部分线路仍使用 +381/+386' },
  { code: '385', zh: '克罗地亚', en: 'Croatia', iso: 'HR' },
  { code: '386', zh: '斯洛文尼亚', en: 'Slovenia', iso: 'SI' },
  { code: '387', zh: '波斯尼亚和黑塞哥维那', en: 'Bosnia and Herzegovina', iso: 'BA' },
  { code: '389', zh: '北马其顿', en: 'North Macedonia', iso: 'MK' },
  { code: '420', zh: '捷克', en: 'Czechia', iso: 'CZ' },
  { code: '421', zh: '斯洛伐克', en: 'Slovakia', iso: 'SK' },
  { code: '423', zh: '列支敦士登', en: 'Liechtenstein', iso: 'LI' },

  // ─── 5 区：拉美与加勒比 ───────────────────────────────────────
  { code: '500', zh: '马尔维纳斯群岛（福克兰群岛）', en: 'Falkland Islands (Malvinas)', iso: 'FK' },
  { code: '501', zh: '伯利兹', en: 'Belize', iso: 'BZ' },
  { code: '502', zh: '危地马拉', en: 'Guatemala', iso: 'GT' },
  { code: '503', zh: '萨尔瓦多', en: 'El Salvador', iso: 'SV' },
  { code: '504', zh: '洪都拉斯', en: 'Honduras', iso: 'HN' },
  { code: '505', zh: '尼加拉瓜', en: 'Nicaragua', iso: 'NI' },
  { code: '506', zh: '哥斯达黎加', en: 'Costa Rica', iso: 'CR' },
  { code: '507', zh: '巴拿马', en: 'Panama', iso: 'PA' },
  { code: '508', zh: '圣皮埃尔和密克隆', en: 'Saint Pierre and Miquelon', iso: 'PM', note: '法国海外集体' },
  { code: '509', zh: '海地', en: 'Haiti', iso: 'HT' },
  { code: '51', zh: '秘鲁', en: 'Peru', iso: 'PE' },
  { code: '52', zh: '墨西哥', en: 'Mexico', iso: 'MX', common: true },
  { code: '53', zh: '古巴', en: 'Cuba', iso: 'CU' },
  { code: '54', zh: '阿根廷', en: 'Argentina', iso: 'AR' },
  { code: '55', zh: '巴西', en: 'Brazil', iso: 'BR' },
  { code: '56', zh: '智利', en: 'Chile', iso: 'CL' },
  { code: '57', zh: '哥伦比亚', en: 'Colombia', iso: 'CO' },
  { code: '58', zh: '委内瑞拉', en: 'Venezuela', iso: 'VE' },
  { code: '590', zh: '瓜德罗普', en: 'Guadeloupe', iso: 'GP', note: '法国海外省，与法属圣马丁、圣巴泰勒米共用 +590' },
  { code: '590', zh: '法属圣马丁', en: 'Saint Martin', iso: 'MF', note: '法国海外集体（圣马丁岛北部），与瓜德罗普共用 +590' },
  { code: '590', zh: '圣巴泰勒米', en: 'Saint Barthélemy', iso: 'BL', note: '法国海外集体，与瓜德罗普共用 +590' },
  { code: '591', zh: '玻利维亚', en: 'Bolivia', iso: 'BO' },
  { code: '592', zh: '圭亚那', en: 'Guyana', iso: 'GY' },
  { code: '593', zh: '厄瓜多尔', en: 'Ecuador', iso: 'EC' },
  { code: '594', zh: '法属圭亚那', en: 'French Guiana', iso: 'GF', note: '法国海外省' },
  { code: '595', zh: '巴拉圭', en: 'Paraguay', iso: 'PY' },
  { code: '596', zh: '马提尼克', en: 'Martinique', iso: 'MQ', note: '法国海外省' },
  { code: '597', zh: '苏里南', en: 'Suriname', iso: 'SR' },
  { code: '598', zh: '乌拉圭', en: 'Uruguay', iso: 'UY' },
  { code: '599', zh: '库拉索', en: 'Curaçao', iso: 'CW', area: '9', note: '荷兰王国构成国' },
  { code: '599', zh: '荷兰加勒比区', en: 'Caribbean Netherlands', iso: 'BQ', area: '7/4/3', note: '博奈尔 7、萨巴 4、圣尤斯特歇斯 3' },

  // ─── 6 区：东南亚与大洋洲 ─────────────────────────────────────
  { code: '60', zh: '马来西亚', en: 'Malaysia', iso: 'MY', common: true },
  { code: '61', zh: '澳大利亚', en: 'Australia', iso: 'AU', common: true, note: '圣诞岛、科科斯群岛等外部领地共用 +61' },
  { code: '61', zh: '圣诞岛', en: 'Christmas Island', iso: 'CX', area: '89164', note: '澳大利亚外部领地' },
  { code: '61', zh: '科科斯（基林）群岛', en: 'Cocos (Keeling) Islands', iso: 'CC', area: '89162', note: '澳大利亚外部领地' },
  { code: '62', zh: '印度尼西亚', en: 'Indonesia', iso: 'ID' },
  { code: '63', zh: '菲律宾', en: 'Philippines', iso: 'PH' },
  { code: '64', zh: '新西兰', en: 'New Zealand', iso: 'NZ' },
  { code: '65', zh: '新加坡', en: 'Singapore', iso: 'SG', common: true },
  { code: '66', zh: '泰国', en: 'Thailand', iso: 'TH', common: true },
  { code: '670', zh: '东帝汶', en: 'Timor-Leste', iso: 'TL' },
  { code: '672', zh: '诺福克岛', en: 'Norfolk Island', iso: 'NF', area: '3', note: '澳大利亚外部领地；+672 亦用于澳大利亚南极基地' },
  { code: '673', zh: '文莱', en: 'Brunei', iso: 'BN' },
  { code: '674', zh: '瑙鲁', en: 'Nauru', iso: 'NR' },
  { code: '675', zh: '巴布亚新几内亚', en: 'Papua New Guinea', iso: 'PG' },
  { code: '676', zh: '汤加', en: 'Tonga', iso: 'TO' },
  { code: '677', zh: '所罗门群岛', en: 'Solomon Islands', iso: 'SB' },
  { code: '678', zh: '瓦努阿图', en: 'Vanuatu', iso: 'VU' },
  { code: '679', zh: '斐济', en: 'Fiji', iso: 'FJ' },
  { code: '680', zh: '帕劳', en: 'Palau', iso: 'PW' },
  { code: '681', zh: '瓦利斯和富图纳', en: 'Wallis and Futuna', iso: 'WF', note: '法国海外集体' },
  { code: '682', zh: '库克群岛', en: 'Cook Islands', iso: 'CK', note: '新西兰自由联合邦' },
  { code: '683', zh: '纽埃', en: 'Niue', iso: 'NU', note: '新西兰自由联合邦' },
  { code: '685', zh: '萨摩亚', en: 'Samoa', iso: 'WS' },
  { code: '686', zh: '基里巴斯', en: 'Kiribati', iso: 'KI' },
  { code: '687', zh: '新喀里多尼亚', en: 'New Caledonia', iso: 'NC', note: '法国海外集体' },
  { code: '688', zh: '图瓦卢', en: 'Tuvalu', iso: 'TV' },
  { code: '689', zh: '法属波利尼西亚', en: 'French Polynesia', iso: 'PF', note: '法国海外集体' },
  { code: '690', zh: '托克劳', en: 'Tokelau', iso: 'TK', note: '新西兰属地' },
  { code: '691', zh: '密克罗尼西亚联邦', en: 'Micronesia', iso: 'FM' },
  { code: '692', zh: '马绍尔群岛', en: 'Marshall Islands', iso: 'MH' },

  // ─── 7 区：俄罗斯与哈萨克斯坦，共用 +7 ─────────────────────────
  { code: '7', zh: '俄罗斯', en: 'Russia', iso: 'RU', common: true, note: '与哈萨克斯坦共用 +7' },
  { code: '7', zh: '哈萨克斯坦', en: 'Kazakhstan', iso: 'KZ', note: '与俄罗斯共用 +7' },

  // ─── 8 区：东亚及国际电话服务 ─────────────────────────────────
  { code: '800', zh: '国际免费电话', en: 'International Freephone (UIFN)', service: true, note: 'ITU 分配的跨境免费受话服务' },
  { code: '808', zh: '国际分摊费用电话', en: 'International Shared Cost Service', service: true, note: '主被叫分摊费用的国际服务' },
  { code: '81', zh: '日本', en: 'Japan', iso: 'JP', common: true },
  { code: '82', zh: '韩国', en: 'South Korea', iso: 'KR', common: true },
  { code: '84', zh: '越南', en: 'Vietnam', iso: 'VN' },
  { code: '86', zh: '中国大陆', en: 'China', iso: 'CN', common: true, note: '中国香港 +852、中国澳门 +853、中国台湾 +886' },
  { code: '870', zh: 'Inmarsat 卫星电话', en: 'Inmarsat SNAC', service: true, note: '海事/陆地卫星电话统一接入码' },
  { code: '881', zh: '全球移动卫星系统', en: 'Global Mobile Satellite System', service: true, area: '6/7/8/9', note: '铱星 6/7、全球星 8/9' },
  { code: '882', zh: '国际电信网络', en: 'International Networks', service: true, note: 'Thuraya 等跨境卫星/VoIP 网络' },
  { code: '883', zh: '国际电信网络（VoIP）', en: 'International Networks (VoIP)', service: true, note: 'ITU 分配的跨境 VoIP 号段' },
  { code: '850', zh: '朝鲜', en: 'North Korea', iso: 'KP' },
  { code: '852', zh: '中国香港', en: 'Hong Kong', iso: 'HK', common: true },
  { code: '853', zh: '中国澳门', en: 'Macao', iso: 'MO', common: true },
  { code: '855', zh: '柬埔寨', en: 'Cambodia', iso: 'KH' },
  { code: '856', zh: '老挝', en: 'Laos', iso: 'LA' },
  { code: '880', zh: '孟加拉国', en: 'Bangladesh', iso: 'BD' },
  { code: '886', zh: '中国台湾', en: 'Taiwan', iso: 'TW', common: true },

  // ─── 9 区：西亚·南亚·中亚 ────────────────────────────────────
  { code: '90', zh: '土耳其', en: 'Turkey', iso: 'TR', common: true, note: '北塞浦路斯使用 +90 392' },
  { code: '91', zh: '印度', en: 'India', iso: 'IN', common: true },
  { code: '92', zh: '巴基斯坦', en: 'Pakistan', iso: 'PK' },
  { code: '93', zh: '阿富汗', en: 'Afghanistan', iso: 'AF' },
  { code: '94', zh: '斯里兰卡', en: 'Sri Lanka', iso: 'LK' },
  { code: '95', zh: '缅甸', en: 'Myanmar', iso: 'MM' },
  { code: '960', zh: '马尔代夫', en: 'Maldives', iso: 'MV' },
  { code: '961', zh: '黎巴嫩', en: 'Lebanon', iso: 'LB' },
  { code: '962', zh: '约旦', en: 'Jordan', iso: 'JO' },
  { code: '963', zh: '叙利亚', en: 'Syria', iso: 'SY' },
  { code: '964', zh: '伊拉克', en: 'Iraq', iso: 'IQ' },
  { code: '965', zh: '科威特', en: 'Kuwait', iso: 'KW' },
  { code: '966', zh: '沙特阿拉伯', en: 'Saudi Arabia', iso: 'SA' },
  { code: '967', zh: '也门', en: 'Yemen', iso: 'YE' },
  { code: '968', zh: '阿曼', en: 'Oman', iso: 'OM' },
  { code: '970', zh: '巴勒斯坦', en: 'Palestine', iso: 'PS', note: 'ITU 分配 +970，部分线路使用以色列 +972' },
  { code: '971', zh: '阿联酋', en: 'United Arab Emirates', iso: 'AE', common: true },
  { code: '972', zh: '以色列', en: 'Israel', iso: 'IL' },
  { code: '973', zh: '巴林', en: 'Bahrain', iso: 'BH' },
  { code: '974', zh: '卡塔尔', en: 'Qatar', iso: 'QA' },
  { code: '975', zh: '不丹', en: 'Bhutan', iso: 'BT' },
  { code: '976', zh: '蒙古', en: 'Mongolia', iso: 'MN' },
  { code: '977', zh: '尼泊尔', en: 'Nepal', iso: 'NP' },
  { code: '979', zh: '国际高费率电话', en: 'International Premium Rate', service: true, note: '跨境高费率信息服务' },
  { code: '98', zh: '伊朗', en: 'Iran', iso: 'IR' },
  { code: '992', zh: '塔吉克斯坦', en: 'Tajikistan', iso: 'TJ' },
  { code: '993', zh: '土库曼斯坦', en: 'Turkmenistan', iso: 'TM' },
  { code: '994', zh: '阿塞拜疆', en: 'Azerbaijan', iso: 'AZ' },
  { code: '995', zh: '格鲁吉亚', en: 'Georgia', iso: 'GE', note: '阿布哈兹使用 +7 840、南奥塞梯使用 +7 940' },
  { code: '996', zh: '吉尔吉斯斯坦', en: 'Kyrgyzstan', iso: 'KG' },
  { code: '998', zh: '乌兹别克斯坦', en: 'Uzbekistan', iso: 'UZ' },
];

/** 按区号首位数字获取所属分区 */
export const zoneOf = (code: string): Zone => ZONES.find(z => z.digits.includes(code[0])) ?? ZONES[0];

/** 完整区号展示/复制格式，如 +86、+1-264、+1-809/829/849 */
export const fullCode = (it: PhoneCodeItem): string => `+${it.code}${it.area ? `-${it.area}` : ''}`;

/** 依据 ISO 3166-1 alpha-2 生成国旗 emoji；国际电话服务返回地球符号 */
export const flagOf = (it: PhoneCodeItem): string =>
    it.iso
        ? String.fromCodePoint(...it.iso.toUpperCase().split('').map(c => 0x1f1e6 + c.charCodeAt(0) - 65))
        : '🌐';

/** 反查区号时参与匹配的全部数字形态：区号本身、区号+附加前缀、附加前缀本身 */
export const searchDigits = (it: PhoneCodeItem): string[] => {
  const digits = [it.code];
  it.area?.split('/').forEach(a => digits.push(it.code + a, a));
  return digits;
};
