import { computed, useAttrs } from 'vue'
import { twMerge } from 'tailwind-merge'
import { clsx } from 'clsx'

export function useIconAttrs(defaultClass: string = 'w-6 h-6 fill-base-content') {
  const attrs = useAttrs()

  // 1. 智能合并 class (使用 clsx 处理可能的对象/数组，再交给 twMerge 去重)
  const mergedClass = computed(() => twMerge(clsx(defaultClass, attrs.class)))

  // 2. 保持响应式地过滤 class 和 style
  const filteredAttrs = computed(() => {
    const res: Record<string, any> = {}
    for (const key in attrs) {
      if (key !== 'class' && key !== 'style') {
        res[key] = attrs[key] // 保持响应式读取
      }
    }
    return res
  })

  return {
    mergedClass,
    filteredAttrs,
    // 单独暴露 style，方便模板绑定
    style: computed(() => attrs.style) 
  }
}
