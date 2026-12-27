<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Upload, Music, FileAudio, Check, LogOut, ArrowLeft, Trash2 } from 'lucide-vue-next'
import { useSupabaseStories } from '@/composables/useSupabaseStories'
import { supabase } from '@/lib/supabase'

const { stories, fetchStories, addStory, deleteStory } = useSupabaseStories()

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'adminxiaoti'
const REMEMBER_KEY = 'starry_admin_remember'

const loggedIn = ref(false)
const password = ref('')
const passwordError = ref('')
const remember = ref(true)

// ---------- 上传表单 ----------
const title = ref('')
const goodnightText = ref('')
const audioFile = ref<File | null>(null)
const audioFileName = ref('')
const audioUrl = ref('')
const isDragging = ref(false)
const isSubmitting = ref(false)
const showSuccess = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

onMounted(() => {
  if (localStorage.getItem(REMEMBER_KEY) === 'true') {
    loggedIn.value = true
    fetchStories()
  }
})

const login = () => {
  if (password.value === ADMIN_PASSWORD) {
    loggedIn.value = true
    if (remember.value) {
      localStorage.setItem(REMEMBER_KEY, 'true')
    }
    passwordError.value = ''
    fetchStories()
  } else {
    passwordError.value = '密码不对'
  }
}

const logout = () => {
  loggedIn.value = false
  localStorage.removeItem(REMEMBER_KEY)
  password.value = ''
  resetForm()
}

// ---------- 文件处理 ----------
const handleFileSelect = (file: File) => {
  if (!file.type.startsWith('audio/')) {
    alert('请选择音频文件')
    return
  }
  audioFile.value = file
  audioFileName.value = file.name
  if (audioUrl.value) URL.revokeObjectURL(audioUrl.value)
  audioUrl.value = URL.createObjectURL(file)
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = false
  const files = e.dataTransfer?.files
  if (files && files.length > 0) handleFileSelect(files[0])
}

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = true
}

const handleDragLeave = () => { isDragging.value = false }

const triggerFileInput = () => { fileInputRef.value?.click() }

const onFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) handleFileSelect(files[0])
}

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const getAudioDuration = (): Promise<string> => {
  return new Promise((resolve) => {
    if (!audioUrl.value) { resolve('00:00'); return }
    const audio = new Audio(audioUrl.value)
    audio.addEventListener('loadedmetadata', () => resolve(formatDuration(audio.duration)))
    audio.addEventListener('error', () => resolve('00:00'))
  })
}

const handleSubmit = async () => {
  if (!title.value.trim()) { alert('请输入故事标题'); return }
  if (!audioFile.value) { alert('请选择音频文件'); return }
  if (!goodnightText.value.trim()) { alert('请输入晚安语'); return }

  isSubmitting.value = true
  try {
    const duration = await getAudioDuration()
    const timestamp = Date.now()
    const ext = audioFileName.value.split('.').pop() || 'm4a'
    const fileName = `story-${timestamp}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('audio')
      .upload(fileName, audioFile.value, { cacheControl: '3600', upsert: false })

    if (uploadError) throw uploadError

    const { data: publicUrlData } = supabase.storage.from('audio').getPublicUrl(fileName)
    addStory({
      title: title.value.trim(),
      audioUrl: publicUrlData.publicUrl,
      audioFileName: audioFileName.value,
      duration,
      goodnightText: goodnightText.value.trim(),
    })

    showSuccess.value = true
    setTimeout(() => {
      resetForm()
      fetchStories()
    }, 1600)
  } catch (error: any) {
    console.error('上传失败:', error)
    alert(`上传失败：${error.message || ''}`)
  } finally {
    isSubmitting.value = false
  }
}

const resetForm = () => {
  title.value = ''
  goodnightText.value = ''
  audioFile.value = null
  audioFileName.value = ''
  if (audioUrl.value) URL.revokeObjectURL(audioUrl.value)
  audioUrl.value = ''
  showSuccess.value = false
  isSubmitting.value = false
}

const handleDelete = async (id: number) => {
  if (!confirm('确定删除这个故事吗？删除后无法恢复。')) return
  await deleteStory(id)
}
</script>

<template>
  <div class="relative z-10 min-h-screen flex flex-col">
    <!-- 未登录：密码门 -->
    <div
      v-if="!loggedIn"
      class="flex-1 flex items-center justify-center p-6"
    >
      <div class="w-full max-w-sm">
        <div class="text-center mb-10">
          <p class="text-[10px] tracking-[0.4em] text-warm-400/70 mb-3">ADMIN</p>
          <h1 class="font-serif text-2xl text-warm-100 tracking-wide">小语星空 · 管理后台</h1>
        </div>

        <div class="space-y-5">
          <input
            id="admin-password"
            name="admin-password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder="管理员密码"
            class="w-full px-5 py-4 rounded-2xl bg-night-800/60 border border-night-700/50 text-warm-50 placeholder-night-500 focus:outline-none focus:border-warm-500/50 focus:ring-2 focus:ring-warm-500/20 transition-all"
            @keyup.enter="login"
          />

          <p v-if="passwordError" class="text-center text-red-400/80 text-sm">{{ passwordError }}</p>

          <label class="flex items-center gap-2 justify-center cursor-pointer select-none">
            <input v-model="remember" type="checkbox" class="accent-warm-500 w-4 h-4" />
            <span class="text-night-400 text-sm">记住我，下次直接进</span>
          </label>

          <button
            class="w-full py-4 rounded-2xl bg-gradient-to-r from-warm-500 to-warm-600 text-white font-medium tracking-wider hover:from-warm-400 hover:to-warm-500 transition-all"
            @click="login"
          >
            进入
          </button>
        </div>

        <div class="text-center mt-8">
          <a href="/" class="text-night-500 text-xs hover:text-warm-300 transition-colors">返回站点</a>
        </div>
      </div>
    </div>

    <!-- 已登录：管理界面 -->
    <div v-else class="flex-1 w-full max-w-2xl mx-auto px-5 py-8 sm:py-12">
      <!-- 顶栏 -->
      <div class="flex items-center justify-between mb-10">
        <div>
          <p class="text-[10px] tracking-[0.4em] text-warm-400/70">ADMIN</p>
          <h1 class="font-serif text-2xl text-warm-100 mt-1">管理后台</h1>
        </div>
        <div class="flex items-center gap-2">
          <a
            href="/"
            class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-night-400 text-xs hover:text-warm-300 hover:bg-white/5 transition"
          >
            <ArrowLeft class="w-3.5 h-3.5" />
            返回站点
          </a>
          <button
            class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-night-400 text-xs hover:text-red-400 hover:bg-white/5 transition"
            @click="logout"
          >
            <LogOut class="w-3.5 h-3.5" />
            退出
          </button>
        </div>
      </div>

      <!-- 上传卡片 -->
      <div class="glass rounded-3xl p-6 sm:p-8 mb-10">
        <!-- 成功提示 -->
        <div v-if="showSuccess" class="py-10 text-center">
          <div class="w-16 h-16 mx-auto mb-5 rounded-full bg-warm-500/20 flex items-center justify-center">
            <Check class="w-8 h-8 text-warm-400" />
          </div>
          <h3 class="font-serif text-xl text-warm-100 mb-2">上传成功</h3>
          <p class="text-night-400 text-sm">新的星星已经点亮了</p>
        </div>

        <template v-else>
          <div class="flex items-center gap-3 mb-6">
            <div class="w-10 h-10 rounded-full bg-warm-500/10 border border-warm-500/20 flex items-center justify-center">
              <Upload class="w-5 h-5 text-warm-400" />
            </div>
            <div>
              <h2 class="font-serif text-lg text-warm-100">上传今晚的故事</h2>
              <p class="text-night-400 text-xs">选音频、写标题、写晚安语</p>
            </div>
          </div>

          <div class="space-y-5">
            <!-- 音频上传 -->
            <div>
              <label class="block text-warm-200 text-sm mb-2">音频文件</label>
              <div
                class="relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-300"
                :class="isDragging
                  ? 'border-warm-500 bg-warm-500/10'
                  : 'border-night-700 hover:border-warm-500/50 hover:bg-night-800/30'"
                @drop="handleDrop"
                @dragover="handleDragOver"
                @dragleave="handleDragLeave"
                @click="triggerFileInput"
              >
                <input
                  ref="fileInputRef"
                  type="file"
                  accept="audio/*"
                  class="hidden"
                  @change="onFileChange"
                />
                <div v-if="!audioFile">
                  <FileAudio class="w-10 h-10 mx-auto mb-2 text-night-500" />
                  <p class="text-night-300 text-sm">点击或拖拽音频到这里</p>
                  <p class="text-night-500 text-xs mt-1">MP3 / WAV / M4A</p>
                </div>
                <div v-else class="flex items-center justify-center gap-3">
                  <Music class="w-7 h-7 text-warm-400" />
                  <div class="text-left">
                    <p class="text-warm-100 text-sm font-medium truncate max-w-[200px]">{{ audioFileName }}</p>
                    <p class="text-night-400 text-xs">点击重新选择</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- 标题 -->
            <div>
              <label class="block text-warm-200 text-sm mb-2">故事标题</label>
              <input
                v-model="title"
                type="text"
                placeholder="给今晚的故事起个名字"
                class="w-full px-4 py-3 rounded-xl bg-night-800/50 border border-night-700/50 text-warm-50 placeholder-night-500 focus:outline-none focus:border-warm-500/50 focus:ring-2 focus:ring-warm-500/20 transition-all text-sm"
                maxlength="30"
              />
            </div>

            <!-- 晚安语 -->
            <div>
              <label class="block text-warm-200 text-sm mb-2">晚安语</label>
              <textarea
                v-model="goodnightText"
                placeholder="写下今晚想对她说的话"
                rows="2"
                class="w-full px-4 py-3 rounded-xl bg-night-800/50 border border-night-700/50 text-warm-50 placeholder-night-500 focus:outline-none focus:border-warm-500/50 focus:ring-2 focus:ring-warm-500/20 transition-all resize-none text-sm"
                maxlength="100"
              />
            </div>

            <!-- 提交 -->
            <button
              :disabled="isSubmitting"
              class="w-full py-3.5 rounded-xl bg-gradient-to-r from-warm-500 to-warm-600 text-white font-medium tracking-wider hover:from-warm-400 hover:to-warm-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              @click="handleSubmit"
            >
              <span v-if="isSubmitting">点亮中...</span>
              <span v-else>点亮这颗星星 ✨</span>
            </button>
          </div>
        </template>
      </div>

      <!-- 故事列表 -->
      <div>
        <h2 class="font-serif text-lg text-warm-100 mb-4">
          故事列表
          <span class="text-night-400 text-sm font-sans font-normal ml-2">共 {{ stories.length }} 颗</span>
        </h2>

        <div class="space-y-2">
          <div
            v-for="story in stories"
            :key="story.id"
            class="flex items-center justify-between px-4 py-3 rounded-xl bg-night-800/30 border border-night-700/30 hover:border-warm-500/20 transition group"
          >
            <div class="min-w-0 flex-1">
              <p class="text-warm-100 text-sm truncate">
                <span class="text-warm-400/70 mr-2">第 {{ story.star_number }} 颗</span>
                {{ story.title }}
              </p>
              <p class="text-night-500 text-xs mt-0.5">{{ story.created_at }} · {{ story.duration }}</p>
            </div>
            <button
              class="ml-3 p-2 rounded-lg text-night-500 hover:text-red-400 hover:bg-white/5 transition opacity-0 group-hover:opacity-100"
              title="删除"
              @click="handleDelete(story.id)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>

        <p v-if="stories.length === 0" class="text-center text-night-500 text-sm py-8">
          还没有故事，上传第一条吧
        </p>
      </div>
    </div>
  </div>
</template>
