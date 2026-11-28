<template>
  <div
    ref="rootEl"
    class="relative w-32 h-40 rounded-2xl shadow-lg group perspective overflow-hidden select-none preserve-3d"
    :class="[ isLocked ? 'cursor-not-allowed' : 'cursor-pointer', { shake: isShaking } ]"
    @click="handleOpen"
    :aria-disabled="isLocked ? 'true' : 'false'"
    role="button"
    :aria-label="`Türchen ${day}`"
  >
    <!-- Unscharfes Hintergrundbild -->
    <div v-if="hasBgImage" class="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
      <div
        class="w-full h-full transition-transform duration-500 ease-out transform-gpu"
        :style="bgStyle"
      />
    </div>

    <!-- Tür-Front -->
    <div
      class="absolute inset-0 z-10 flex items-center justify-center text-3xl font-bold rounded-2xl shadow-inner backface-hidden transition-transform duration-500 ease-out transform-gpu
             border border-white/20 bg-white/10 text-white"
      :class="[ { 'rotate-y-180': isOpen }, isLocked ? 'backdrop-blur-md' : 'backdrop-blur-0' ]"
    >
      <div class="flex items-center gap-2 leading-none">
        <span>{{ day }}</span>
        <svg
          v-if="!isOpen && isLocked"
          class="w-6 h-6 opacity-80"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
        >
          <path fill-rule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3A2.25 2.25 0 004.5 12v7.5A2.25 2.25 0 006.75 21.75h10.5A2.25 2.25 0 0019.5 19.5V12a2.25 2.25 0 00-2.25-2.25v-3A5.25 5.25 0 0012 1.5zm-3 9.75V6.75a3 3 0 116 0v4.5h-6z" clip-rule="evenodd"/>
        </svg>
      </div>
    </div>

    <!-- Tür-Innen (Rückseite) -->
    <div
      class="absolute inset-0 z-10 flex items-center justify-center text-3xl font-bold rounded-2xl shadow-inner backface-hidden transition-transform duration-500 ease-out transform-gpu
             border border-white/20 bg-white/10 text-white rotate-y-180"
      :class="[ { 'rotate-y-0': isOpen }, isLocked ? 'backdrop-blur-md' : 'backdrop-blur-0' ]"
    >
      <div class="flex items-center gap-2 leading-none">
        <span>{{ day }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue"
import { asset } from "../utils/asset.js"

const props = defineProps({
  day: { type: Number, required: true },
  content: { type: Object, required: true },
  activeMonth: { type: Number, default: 12 },
  resetKey: { type: Number, default: 0 }
})
const emit = defineEmits(["open"])

const rootEl = ref(null)
const isOpen = ref(false)
const isShaking = ref(false)

// Bild-Background
const hasBgImage = ref(false)
const bgUrl = ref(null)
const bgStyle = computed(() => {
  if (!hasBgImage.value || !bgUrl.value) return {}
  // leichtes Zoom + Blur, und beim Öffnen horizontal spiegeln (vertikale Achse)
  const transform = `scale(1.08) ${isOpen.value ? 'scaleX(-1)' : ''}`
  const filter = isLocked.value ? 'blur(6px) brightness(0.95)' : 'none'
  return {
    backgroundImage: `url("${bgUrl.value}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    filter,
    transform
  }
})

function resolveBgUrl(raw) {
  if (!raw || typeof raw !== 'string' || !raw.trim()) return null
  return asset(raw)
}
function preloadImage(url) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = url
  })
}
async function updateBackground() {
  const url = resolveBgUrl(props.content?.backgroundImg)
  if (!url) {
    hasBgImage.value = false
    bgUrl.value = null
    return
  }
  const ok = await preloadImage(url)
  hasBgImage.value = !!ok
  bgUrl.value = ok ? url : null
}

// Gesperrt nur, wenn: nicht im aktiven Monat ODER Tag > heute
const isLocked = computed(() => {
  const now = new Date()
  const inActiveMonth = now.getMonth() === (props.activeMonth - 1)
  const today = now.getDate()
  return !inActiveMonth || props.day > today
  //return false
})

function handleOpen() {
  if (isLocked.value) {
    isShaking.value = true
    setTimeout(() => (isShaking.value = false), 600)
    return
  }
  if (isOpen.value) return
  isOpen.value = true

  // Start-Rect (für "Rückseite wird zum Modal")
  const r = rootEl.value?.getBoundingClientRect()
  const rect = r ? { top: r.top, left: r.left, width: r.width, height: r.height } : null

  // Modal sehr früh öffnen, damit die Animation übergeht (~100–130ms)
  setTimeout(() => emit("open", { content: props.content, rect }), 120)
}

function reverse(s){
  return s.toString().split("").reverse().join("");
}

// Modal wurde geschlossen -> Tür zurückklappen
watch(
  () => props.resetKey,
  () => { isOpen.value = false }
)

// Hintergrund bei Content-Änderung laden
watch(() => props.content, updateBackground, { immediate: true })
</script>

<style scoped>
.perspective { perspective: 1000px; }
.preserve-3d { transform-style: preserve-3d; }
.backface-hidden { backface-visibility: hidden; }
.rotate-y-180 { transform: rotateY(180deg); }
.rotate-y-0 { transform: rotateY(0deg); }

@keyframes shake {
  0% { transform: translateX(0) rotate(0deg); }
  15% { transform: translateX(-4px) rotate(-2deg); }
  30% { transform: translateX(4px) rotate(2deg); }
  45% { transform: translateX(-3px) rotate(-1.5deg); }
  60% { transform: translateX(3px) rotate(1.5deg); }
  75% { transform: translateX(-2px) rotate(-1deg); }
  100% { transform: translateX(0) rotate(0deg); }
}
.shake { animation: shake 0.6s ease-in-out; }
</style>