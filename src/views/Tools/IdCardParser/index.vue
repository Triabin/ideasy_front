<!-- 身份证解析工具路由页面 -->
<template>
  <div class="w-full flex flex-col gap-4 p-4 overflow-y-auto">
    <h1 class="w-full text-center text-3xl mt-2">身份证解析</h1>
    <p class="text-sm opacity-70 text-center">
      解析 18 位中国居民身份证的户籍登记地、出生日期、年龄与性别，并校验日期和校验码。
    </p>

    <!-- 号码输入 -->
    <div class="card bg-base-200 shadow-sm">
      <div class="card-body gap-3">
        <div class="flex items-center gap-2">
          <h2 class="card-title text-base">身份证号码</h2>
          <span class="badge badge-sm badge-success badge-soft ml-auto">仅在本地解析</span>
        </div>
        <div class="flex flex-col sm:flex-row gap-2">
          <label class="input input-lg grow flex items-center gap-2 min-w-0" :class="{ 'input-error': idInput && !result.ok }">
            <span class="sr-only">18 位身份证号码</span>
            <input
                v-model="idInput"
                type="text"
                class="grow min-w-0 font-mono tracking-wider"
                placeholder="请输入 18 位身份证号码"
                autocomplete="off"
                spellcheck="false"
                @input="uppercaseInput"
            />
            <span class="text-xs opacity-50 tabular-nums shrink-0">{{ normalizedLength }}/18</span>
          </label>
          <div class="flex gap-2 shrink-0">
            <button class="btn grow sm:grow-0" @click="() => idInput = EXAMPLE_ID">填入示例</button>
            <button class="btn btn-ghost grow sm:grow-0" :disabled="!idInput" @click="idInput = ''">清空</button>
          </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div class="rounded-lg bg-base-100 px-3 py-2 border-l-4 border-primary">
            <b class="text-primary">第 1～6 位</b><span class="opacity-60 ml-1.5">地址码</span>
          </div>
          <div class="rounded-lg bg-base-100 px-3 py-2 border-l-4 border-secondary">
            <b class="text-secondary">第 7～14 位</b><span class="opacity-60 ml-1.5">出生日期码</span>
          </div>
          <div class="rounded-lg bg-base-100 px-3 py-2 border-l-4 border-accent">
            <b class="text-accent">第 15～17 位</b><span class="opacity-60 ml-1.5">顺序码</span>
          </div>
          <div class="rounded-lg bg-base-100 px-3 py-2 border-l-4 border-base-content/40">
            <b>第 18 位</b><span class="opacity-60 ml-1.5">校验码</span>
          </div>
        </div>
        <p class="text-xs opacity-50">支持粘贴含空格或短横线的号码，末位 X 不区分大小写；输入后自动解析。</p>
      </div>
    </div>

    <div v-if="idInput && !result.ok" class="alert alert-error shadow-sm" role="alert">
      <span>{{ result.error }}</span>
    </div>

    <template v-if="info">
      <!-- 核心解析结果 -->
      <div class="card bg-base-200 shadow-sm">
        <div class="card-body gap-4">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="card-title text-base">解析结果</h2>
            <span class="badge badge-success">校验通过</span>
            <CopyBtn class="ml-auto" label="复制结果" :value="summary" title="复制完整解析结果" popup-toast="on" :duration="1500"/>
          </div>

          <div class="rounded-xl border border-base-300 bg-base-100 px-3 py-4 text-center overflow-x-auto">
            <div class="inline-flex items-center gap-2 sm:gap-3 font-mono text-xl sm:text-2xl font-semibold tracking-wider whitespace-nowrap">
              <span class="text-primary" title="地址码">{{ info.addressCode }}</span>
              <span class="text-secondary" title="出生日期码">{{ info.birthCode }}</span>
              <span class="text-accent" :title="`顺序码，第 17 位为${info.gender === '男' ? '奇数' : '偶数'}`">{{ info.sequenceCode }}</span>
              <span title="校验码">{{ info.checkCode }}</span>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <div class="rounded-xl border border-base-300 bg-base-100 p-4 sm:col-span-2 lg:col-span-2">
              <div class="text-xs opacity-55 mb-1">户籍登记地</div>
              <div class="text-lg font-semibold wrap-break-word">{{ info.region }}</div>
              <div class="font-mono text-xs opacity-50 mt-1">{{ info.addressCode }}</div>
            </div>
            <div class="rounded-xl border border-base-300 bg-base-100 p-4">
              <div class="text-xs opacity-55 mb-1">出生日期</div>
              <div class="text-lg font-semibold font-mono">{{ info.birthday }}</div>
              <div class="text-xs opacity-50 mt-1">{{ info.birthCode }}</div>
            </div>
            <div class="rounded-xl border border-base-300 bg-base-100 p-4">
              <div class="text-xs opacity-55 mb-1">性别</div>
              <div class="text-lg font-semibold" :class="info.gender === '男' ? 'text-info' : 'text-secondary'">{{ info.gender }}</div>
              <div class="text-xs opacity-50 mt-1">第 17 位：{{ info.sequenceCode[2] }}（{{ Number(info.sequenceCode[2]) % 2 ? '奇数' : '偶数' }}）</div>
            </div>
            <div class="rounded-xl border border-base-300 bg-base-100 p-4 sm:col-span-2 lg:col-span-4">
              <div class="flex items-baseline gap-2">
                <span class="text-xs opacity-55">年龄</span>
                <span class="text-2xl font-semibold tabular-nums">{{ info.age }}</span>
                <span class="text-sm">周岁</span>
                <span class="text-xs opacity-45 ml-auto">按今天日期计算</span>
              </div>
            </div>
          </div>

          <div v-if="!info.regionKnown" class="alert alert-warning text-sm">
            <span>号码结构、出生日期和校验码均有效，但当前区划数据未收录此地址码；早期证件可能使用已撤并的历史区划。</span>
          </div>
        </div>
      </div>

      <!-- 编码明细 -->
      <div class="card bg-base-200 shadow-sm">
        <div class="card-body gap-3">
          <h2 class="card-title text-base">编码明细</h2>
          <div class="overflow-x-auto rounded-lg border border-base-300 bg-base-100">
            <table class="table table-sm">
              <thead>
              <tr>
                <th>字段</th>
                <th>位置</th>
                <th>编码</th>
                <th>含义</th>
              </tr>
              </thead>
              <tbody>
              <tr>
                <td>地址码</td>
                <td class="font-mono">1～6</td>
                <td class="font-mono text-primary">{{ info.addressCode }}</td>
                <td>{{ info.region }}</td>
              </tr>
              <tr>
                <td>出生日期码</td>
                <td class="font-mono">7～14</td>
                <td class="font-mono text-secondary">{{ info.birthCode }}</td>
                <td>{{ info.birthday }}</td>
              </tr>
              <tr>
                <td>顺序码</td>
                <td class="font-mono">15～17</td>
                <td class="font-mono text-accent">{{ info.sequenceCode }}</td>
                <td>同一地址码与生日内的分配顺序；第 17 位奇数为男、偶数为女</td>
              </tr>
              <tr>
                <td>校验码</td>
                <td class="font-mono">18</td>
                <td class="font-mono">{{ info.checkCode }}</td>
                <td>ISO 7064:1983 MOD 11-2 校验通过</td>
              </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <details class="collapse collapse-arrow bg-base-100 border border-base-300">
      <summary class="collapse-title font-semibold">编码规则与隐私说明</summary>
      <div class="collapse-content text-sm leading-6 opacity-75">
        <p>地址码表示号码登记时的户籍所在地，并不一定是当前居住地或当前户籍地；户口迁移通常不会更换身份证号码。行政区划撤并后，旧证件中的地址码仍可能继续存在。</p>
        <p class="mt-2">本工具使用本地行政区划数据进行解析，不会上传或保存输入的身份证号码。复制结果时请注意保护个人敏感信息。</p>
      </div>
    </details>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import CopyBtn from '@/components/CopyBtn/index.vue';
import { EXAMPLE_ID, normalizeChineseId, parseChineseId } from './idCard';

const idInput = ref('');
const result = computed(() => parseChineseId(idInput.value));
const info = computed(() => result.value.ok ? result.value.info : null);
const normalizedLength = computed(() => normalizeChineseId(idInput.value).length);

const summary = computed(() => {
  if (!info.value) return '';
  const item = info.value;
  return [
    `身份证号码：${item.id}`,
    `户籍登记地：${item.region}（${item.addressCode}）`,
    `出生日期：${item.birthday}`,
    `年龄：${item.age} 周岁`,
    `性别：${item.gender}`,
    '校验结果：通过'
  ].join('\n');
});

function uppercaseInput(event: Event) {
  idInput.value = (event.target as HTMLInputElement).value.toUpperCase();
}
</script>
