/**
 * ============================================================
 *  站点主体配置 —— 想换人物、站点名、头像、入场密码，只改这里
 *  其他文件全部从这里读取，不需要再逐个页面改文案
 * ============================================================
 */
export const siteConfig = {
  /** 网站主体人物（原来的「小华」） */
  mainName: '小语',

  /** 互动栏里的另一个人 / 对方身份 */
  partnerName: '哥哥',

  /** 管理员署名（晚安语、管理员发布的树洞评论、信件、小记） */
  adminName: '灵川',

  /** 进入网站的密码 */
  entryPassword: 'lingyu',

  /** 主体人物头像 */
  mainAvatar: '/avatar-main.jpeg',

  /** 对方（管理员）头像 */
  partnerAvatar: '/avatar-admin.jpg',

  /**
   * 历史头像路径（含 URL 编码写法），
   * 读取数据库里的旧数据时自动换成上面当前的头像
   */
  legacyMainAvatars: [
    '/22ac9f2d01f7211efc1f5d39a76f8e0c.jpg',
    '/微信图片_2026-08-06_121603_195.jpg',
    '/%E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_2026-08-06_121603_195.jpg',
  ],

  /** 历史的管理员头像路径，读取旧数据时自动换成新的管理员头像 */
  legacyPartnerAvatars: ['/f52d1b93b90d9a847ca9761205376327.jpg'],

  /**
   * 历史主体人物称呼，
   * 用来兼容用户浏览器里已经存下的旧身份（改名后自动迁移）
   */
  legacyMainNames: ['小华'],
} as const

/** 站点全名，例如「小语星空广播站」 */
export const siteTitle = `${siteConfig.mainName}星空广播站`

/** 导航栏 Logo 文案，例如「小语星空」 */
export const siteShortTitle = `${siteConfig.mainName}星空`

/**
 * 把历史称呼（例如旧名字「小华」）换成当前主体人物的名字，
 * 这样数据库里早就存下的评论 / 信件 / 小记也会一起显示新名字
 */
export function displayName(name?: string | null): string {
  const raw = (name || '').trim()
  if (!raw) return siteConfig.mainName
  return (siteConfig.legacyMainNames as readonly string[]).includes(raw)
    ? siteConfig.mainName
    : raw
}
