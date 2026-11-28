<template>
  <!-- unsichtbarer Overlay + Karte -->
  <div class="fixed inset-0 z-50 pointer-events-none">
    <div class="absolute inset-0">
      <!-- Klick neben der Karte schließt -->
      <div
        class="absolute inset-0 z-40 pointer-events-auto"
        aria-hidden="true"
        @click="handleClose"
      ></div>

      <div
        class="fixed z-50 rounded-2xl shadow-2xl border border-white/20 bg-white/10 backdrop-blur-md text-white transform-gpu transition-all duration-500 ease-out pointer-events-auto overflow-hidden"
        :style="cardStyle"
        @click.stop
      >
        <!-- Close -->
        <button
          class="absolute top-3 right-3 z-10 text-white/90 hover:text-white text-2xl font-bold"
          aria-label="Close"
          @click="handleClose"
        >
          ×
        </button>

        <!-- Inhalt: Header + scrollbarer Body -->
        <div class="w-full h-full flex flex-col overflow-hidden">
          <!-- Header -->
          <div class="p-6 pb-2 shrink-0">
            <h2 class="text-xl font-semibold">Türchen {{ content?.day }}</h2>
            <h3 v-if="content?.title" class="text-lg text-white/95 mt-1">{{ content.title }}</h3>
          </div>

          <!-- Scrollbarer Bereich -->
          <div class="flex-1 overflow-y-auto px-6 pb-6 space-y-5 no-scrollbar">
            <!-- Body-Absätze -->
            <template v-if="bodyParas.length">
              <p v-for="(para, i) in bodyParas" :key="'p-'+i" class="text-white/90 leading-relaxed">
                {{ para }}
              </p>
            </template>

            <!-- Bilder -->
            <template v-if="images.length">
              <div v-for="(img, i) in images" :key="'img-'+i" class="space-y-2">
                <img
                  class="w-full rounded-lg object-cover"
                  :src="asset(img.src)"
                  :alt="img.alt || ''"
                  loading="lazy"
                />
                <p v-if="img.caption" class="text-white/75 text-sm">{{ img.caption }}</p>
              </div>
            </template>

            <!-- Video(s) -->
            <template v-if="videos.length">
              <div v-for="(vid, i) in videos" :key="'vid-'+i" class="space-y-2">
                <video
                  class="w-full rounded-lg"
                  controls
                  playsinline
                  :poster="vid.poster ? asset(vid.poster) : null"
                >
                  <source :src="asset(vid.src)" :type="vid.type || 'video/mp4'">
                  Dein Browser unterstützt das Video-Tag nicht.
                </video>
                <p v-if="vid.caption" class="text-white/75 text-sm">{{ vid.caption }}</p>
              </div>
            </template>

            <!-- Links -->
            <template v-if="links.length">
              <div class="space-y-2">
                <a
                  v-for="(l, i) in links"
                  :key="'link-'+i"
                  class="text-sky-300 hover:text-sky-200 underline break-all"
                  :href="l.url"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ l.label || l.url }}
                </a>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, computed, onBeforeUnmount } from 'vue'
import { asset } from '../utils/asset.js'

const props = defineProps({
  content: { type: Object, required: true },
  // { top, left, width, height } in Viewport-Koordinaten (von Door.vue)
  originRect: { type: Object, default: null }
})
const emit = defineEmits(['close'])

const rect = ref({ top: 0, left: 0, width: 0, height: 0 })
const opacity = ref(0)

// responsive Zielgrößen (px) für mobile/md/lg/xl
function getTargetSize() {
  const vw = window.innerWidth
  const vh = window.innerHeight

  let w, h
  if (vw < 768) {
    // Mobile: breiter und deutlich höher
    w = Math.min(384, vw - 24)
    h = Math.round(vh * 0.9)
  } else if (vw >= 1280) { 
    w = 640; h = 832 
  } else if (vw >= 1024) { 
    w = 560; h = 720 
  } else { 
    w = 480; h = 640 
  }

  // kleinerer Rand auf Mobile
  const margin = vw < 768 ? 24 : 48
  w = Math.min(w, vw - margin)
  h = Math.min(h, vh - margin)
  return { width: w, height: h }
}

function computeTargetRect() {
  const { width, height } = getTargetSize()
  return {
    width,
    height,
    left: Math.round((window.innerWidth - width) / 2),
    top: Math.round((window.innerHeight - height) / 2)
  }
}

// Sanfte Größen-/Positions-Animation
const cardStyle = computed(() => ({
  top: rect.value.top + 'px',
  left: rect.value.left + 'px',
  width: rect.value.width + 'px',
  height: rect.value.height + 'px',
  opacity: opacity.value
}))

// Content-Felder sicher in Arrays mappen
const bodyParas = computed(() => {
  const b = props.content?.body
  if (!b) return []
  return Array.isArray(b) ? b : [b]
})
const images = computed(() => Array.isArray(props.content?.images) ? props.content.images : [])
const videos = computed(() => {
  if (Array.isArray(props.content?.videos)) return props.content.videos
  return props.content?.video ? [props.content.video] : []
})
const links = computed(() => Array.isArray(props.content?.links) ? props.content.links : [])

function applyTarget() {
  rect.value = computeTargetRect()
}

function onResize() {
  // während geöffnet halten wir es groß and zentriert
  if (opacity.value > 0) applyTarget()
}

onMounted(() => {
  // Startzustand: Position/Größe des Türchens
  const start = props.originRect ?? computeTargetRect()
  rect.value = { ...start }
  opacity.value = 0

  // Nächster Frame -> animiere zu Ziel
  requestAnimationFrame(() => {
    opacity.value = 1
    applyTarget()
  })

  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
})

function handleClose() {
  // Rückanimation zum Ursprung (falls vorhanden)
  if (props.originRect) {
    rect.value = { ...props.originRect }
    opacity.value = 0
    setTimeout(() => emit('close'), 500)
  } else {
    emit('close')
  }
}
</script>

<style scoped>
/* keine zusätzliche Abdunklung, Card selbst ist scrollfähig */
.no-scrollbar {
  -ms-overflow-style: none; /* IE/Edge */
  scrollbar-width: none;    /* Firefox */
}
.no-scrollbar::-webkit-scrollbar {
  width: 0;
  height: 0;
}
</style>