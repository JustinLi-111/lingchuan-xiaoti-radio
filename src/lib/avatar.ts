// 头像资源与历史数据兼容：名字、头像统一在 @/config/site.ts 里配置
import { siteConfig } from '@/config/site'

export const PARTNER_AVATAR = siteConfig.partnerAvatar
export const MAIN_AVATAR = siteConfig.mainAvatar

// 数据库里已经存下的旧头像路径（含 URL 编码写法），读取时统一换成新头像
export function normalizeAvatar(avatar?: string | null): string {
  if (!avatar) return ''
  const legacy = siteConfig.legacyMainAvatars as readonly string[]
  return legacy.includes(avatar.trim()) ? MAIN_AVATAR : avatar
}
