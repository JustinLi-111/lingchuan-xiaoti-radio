import { createClient } from '@supabase/supabase-js'

const configuredUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * 数据库请求统一走站点自己的 /api 同源代理：
 * 生产环境直接用当前访问的域名，以后换域名不用改环境变量、不用重新构建；
 * 本地开发（localhost）仍用 .env 里配置的地址。
 */
const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(window.location.origin)
const supabaseUrl = configuredUrl.endsWith('/api') && !isLocal
  ? `${window.location.origin}/api`
  : configuredUrl

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase 配置未设置，请在 .env 文件中配置 VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY')
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '')

// 历史数据里的存储地址（*.supabase.co 或旧域名）统一换成当前站点的代理地址
export const toProxiedUrl = (url: string): string => {
  if (!url || !supabaseUrl) return url
  const storagePath = url.match(/^https?:\/\/[^/]+(\/storage\/v1\/object\/public\/.+)$/)
  return storagePath ? `${supabaseUrl}${storagePath[1]}` : url
}

export default supabase