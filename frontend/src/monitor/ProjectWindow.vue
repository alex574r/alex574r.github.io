<script setup>
// Ventana del monitor: la información de un proyecto, o los iconos de todos (el administrador de programas).
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { t } from '../shared/i18n.js'
import RichText from '../shared/RichText.vue'
import { clampDrag, startDrag } from './drag.js'
import { sound } from './sound.js'

// `active` es la de delante: solo ella tiene sonido
const props = defineProps({ project: { type: Object, required: true }, active: { type: Boolean, default: true } })
defineEmits(['close', 'minimize', 'raise', 'open'])

const max = ref(false)
const moved = ref({ x: 0, y: 0 })

// si la muestra es el mismo logo del icono, con texto no hace falta repetirlo en grande
const logoOnly = computed(() => !!props.project.media && props.project.media === props.project.icon)
const figure = computed(() => !!props.project.media && !(logoOnly.value && props.project.paragraphs.length))
// pie de la figura si hay captura o video; si no, va bajo el título (la fecha)
const captioned = computed(() => figure.value && !logoOnly.value)

// minimizada o fuera de la vista, el video se detiene: no debe seguir sonando
const root = ref(null)
const video = ref(null)
let seen
onMounted(() => {
  if (!video.value) return
  seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? video.value.play().catch(() => {}) : video.value.pause()))
  seen.observe(root.value)
})
onUnmounted(() => seen?.disconnect())

// Se arrastra por la barra sin salirse de la pantalla
function drag(event) {
  if (max.value || event.button !== 0 || event.target.closest('button')) return
  const bar = event.currentTarget
  const box = bar.parentElement
  const area = box.offsetParent
  const from = moved.value
  const limits = { left: box.offsetLeft, top: box.offsetTop, width: box.offsetWidth, barHeight: bar.offsetHeight }
  const size = { width: area.clientWidth, height: area.clientHeight }
  startDrag(bar, event, (delta) => (moved.value = clampDrag({ x: from.x + delta.x, y: from.y + delta.y }, limits, size)))
}
</script>

<template>
  <div ref="root" class="os-window y2k-window" :class="{ max, active }" role="dialog" :aria-label="project.name"
    :data-window="project.id" :style="max ? null : { translate: `${moved.x}px ${moved.y}px` }"
    @pointerdown="$emit('raise')" @focusin="$emit('raise')" @keydown.esc="$emit('close')">
    <div class="y2k-bar" @pointerdown="drag">
      <img v-if="project.icon" :src="project.icon" alt="" draggable="false" />
      <span>{{ project.name }}</span>
      <button type="button" :aria-label="t('Minimizar')" @click="$emit('minimize')">_</button>
      <button type="button" :aria-label="t('Maximizar')" :aria-pressed="max" @click="max = !max">□</button>
      <button type="button" class="os-close" :aria-label="t('Cerrar')" @click="$emit('close')">×</button>
    </div>
    <!-- data-lenis-prevent: aquí la rueda desplaza la ventana, no la página -->
    <div class="os-window-body" data-lenis-prevent>
      <ul v-if="project.programs" class="os-programs">
        <li v-for="program in project.programs" :key="program.id">
          <button type="button" class="os-program" @click="$emit('open', program.id)">
            <img :src="program.icon || '/monitor/icons/proyecto.svg'" alt="" />
            <span>{{ program.name }}</span>
          </button>
        </li>
      </ul>
      <article v-else class="os-doc">
        <header class="os-doc-head">
          <img v-if="!figure && project.icon" :src="project.icon" alt="" />
          <div>
            <h2>{{ project.name }}</h2>
            <p v-if="!captioned && project.caption" class="os-doc-sub"><RichText :text="project.caption" /></p>
          </div>
        </header>
        <div v-if="project.links.length" class="os-window-links">
          <a v-for="link in project.links" :key="link.href" :href="link.href" target="_blank">{{ link.label }}</a>
        </div>
        <p v-for="(paragraph, i) in project.paragraphs" :key="i"><RichText :text="paragraph" /></p>
        <figure v-if="figure">
          <video v-if="project.media_type === 'video'" ref="video" autoplay loop playsinline :src="project.media"
            :muted="sound.muted || !active" :volume="sound.volume"></video>
          <img v-else :src="project.media" :alt="project.name" />
          <figcaption v-if="captioned && project.caption"><RichText :text="project.caption" /></figcaption>
        </figure>
      </article>
    </div>
  </div>
</template>
