import IdCard from '@/components/icons/IdCard.vue';

export default {
  title: '身份证解析',
  menuOrder: 35,
  hidden: false,
  icon: IdCard,
  tags: ['身份证', '身份证号码', '证件解析', '户籍所在地', '生日', '性别', '校验码'],
  desc: '本地解析 18 位中国居民身份证号码，提取户籍登记地、出生日期、年龄与性别，高亮各编码区段，并校验出生日期合法性和 MOD 11-2 校验码。'
}
