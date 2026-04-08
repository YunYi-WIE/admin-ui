import { computed } from 'vue'
import { useRoute } from 'vue-router'

/** 读取当前路由上的后台页面元信息（与 router meta 对齐） */
export function usePageMeta() {
  const route = useRoute()
  return computed(() => ({
    title: route.meta.title || '',
    description: route.meta.description || '',
    apiRef: route.meta.apiRef || ''
  }))
}
