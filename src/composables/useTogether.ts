import { computed, ref } from 'vue'
import { supabase } from '@/lib/supabase'

/**
 * 双人互动：星图望远镜光点。
 *
 * 只同步「对方正在看哪颗星」，状态存在 room_state 表的 gaze 一行。
 * 用轮询而不是 Supabase Realtime：本站 REST 走 Cloudflare 同源代理 /api，
 * Realtime 的 WebSocket 升级在 Pages Function 下无法配对。
 */

const TABLE = 'room_state'
const POLL_MS = 8_000
const START_DELAY_MS = 1_500

export interface Gaze {
  by: string
  starId: number
  title: string
  at: number
}

/* ---------------- 设备身份（只用于区分自己和对方） ---------------- */
const DEVICE_KEY = 'starryDeviceId'

const readDeviceId = () => {
  let id = localStorage.getItem(DEVICE_KEY)
  if (!id) {
    id = `d${Math.random().toString(36).slice(2, 10)}`
    localStorage.setItem(DEVICE_KEY, id)
  }
  return id
}

export const deviceId = readDeviceId()

/* ---------------- 轮询 ---------------- */
const rows = ref<Record<string, any>>({})

let timer: number | null = null
let polling = false
let started = false

const pull = async () => {
  if (polling || document.hidden) return
  polling = true
  try {
    const { data } = await supabase.from(TABLE).select('key, payload')
    const map: Record<string, any> = {}
    for (const row of data ?? []) {
      map[row.key] = row.payload ?? {}
    }
    rows.value = map
  } catch {
    // 拉取失败时静默忽略，下一轮再试
  } finally {
    polling = false
  }
}

const push = async (key: string, payload: any) => {
  rows.value = { ...rows.value, [key]: payload }
  await supabase.from(TABLE).upsert(
    { key, payload, updated_at: new Date().toISOString() },
    { onConflict: 'key' },
  )
}

const clearTimer = () => {
  if (timer !== null) {
    clearTimeout(timer)
    timer = null
  }
}

const scheduleNext = () => {
  clearTimer()
  if (document.hidden) return
  timer = window.setTimeout(async () => {
    timer = null
    await pull()
    scheduleNext()
  }, POLL_MS)
}

const ensurePolling = () => {
  if (started) return
  started = true
  // 先让首屏的故事/小记请求跑完，再开始同步，避免在移动端抢带宽
  window.setTimeout(() => {
    if (document.hidden) return
    void pull()
    scheduleNext()
  }, START_DELAY_MS)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimer()
      return
    }
    clearTimer()
    void pull().finally(scheduleNext)
  })
}

/* ---------------- 派生状态 ---------------- */
const gaze = computed<Gaze | null>(() => rows.value['gaze'] ?? null)

/** 对方正在看的星，60s 内有效 */
const partnerGaze = computed(() => {
  const g = gaze.value
  if (!g || g.by === deviceId) return null
  if (Date.now() - (g.at ?? 0) > 60_000) return null
  return g
})

/* ---------------- 动作 ---------------- */
const publishGaze = async (starId: number, title: string) => {
  await push('gaze', { by: deviceId, starId, title, at: Date.now() })
}

export const useTogether = () => {
  ensurePolling()
  return {
    deviceId,
    gaze,
    partnerGaze,
    publishGaze,
  }
}
