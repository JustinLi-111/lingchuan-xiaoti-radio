// 头像资源与历史数据兼容：名字、头像统一在 @/config/site.ts 里配置
import { siteConfig } from '@/config/site'

export const PARTNER_AVATAR = siteConfig.partnerAvatar
export const MAIN_AVATAR = siteConfig.mainAvatar

// 数据库里已经存下的旧头像路径（含 URL 编码写法），读取时统一换成新头像
export function normalizeAvatar(avatar?: string | null): string {
  if (!avatar) return ''
  const raw = avatar.trim()
  if ((siteConfig.legacyMainAvatars as readonly string[]).includes(raw)) return MAIN_AVATAR
  if ((siteConfig.legacyPartnerAvatars as readonly string[]).includes(raw)) return PARTNER_AVATAR
  return avatar
}
