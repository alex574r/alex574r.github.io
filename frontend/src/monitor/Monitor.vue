<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
import './monitor.css'
import { keepInside, startDrag } from './drag.js'
import { activeWindow, closeWindow, openWindow, raiseWindow, zOf } from './windows.js'
import { t } from '../shared/i18n.js'
import ProjectWindow from './ProjectWindow.vue'
import StartMenu from './StartMenu.vue'
import Tray from './Tray.vue'
import Y2kDecor from '../shared/y2k/Y2kDecor.vue'

const props = defineProps({ projects: { type: Array, required: true } })

const stage = ref(null)
const screen = ref(null)
const is3d = ref(false)
let monitor = null

// Hasta 3 ventanas; minimizadas quedan en la barra de tareas
const windows = ref([])
const active = computed(() => activeWindow(windows.value))
const manager = computed(() => ({
  id: 'manager', name: t('Portafolio de proyectos'), icon: '/img/y2k/programs.png',
  paragraphs: [], links: [], programs: props.projects,
}))
const programOf = (id) => (id === 'manager' ? manager.value : props.projects.find((project) => project.id === id))
const focus = (selector) => nextTick(() => screen.value.querySelector(selector)?.focus({ preventScroll: true }))
const menu = ref(false)
const open = (id) => {
  menu.value = false
  openWindow(windows.value, id)
  focus(`[data-window="${id}"] .os-close`)
}
const close = (id) => {
  closeWindow(windows.value, id)
  focus(`[data-id="${id}"], .os-start`) // el teclado vuelve al icono, o a Inicio si no tiene
}
// en la barra: la de delante se minimiza; las demás pasan delante
const task = (item) => (active.value === item ? (item.minimized = true) : raiseWindow(windows.value, item.id))

// el menú Inicio se cierra al pulsar fuera
const outside = (event) => event.target.closest?.('.os-start, .os-start-menu') || (menu.value = false)
onMounted(() => addEventListener('pointerdown', outside))
onUnmounted(() => removeEventListener('pointerdown', outside))

// Los iconos se cambian de sitio arrastrándolos; un clic sin moverlos abre el programa
const places = reactive({}) // id → cuánto se apartó de su hueco
let dragged = () => false
function grab(event, id) {
  dragged = () => false
  // con el dedo solo se arrastra desde el dibujo: un deslizamiento en lo demás desplaza la página
  if (event.button !== 0 || (event.pointerType === 'touch' && event.target.tagName !== 'IMG')) return
  const icon = event.currentTarget
  const area = icon.offsetParent
  const from = places[id] ?? { x: 0, y: 0 }
  const box = { left: icon.offsetLeft, top: icon.offsetTop, width: icon.offsetWidth, height: icon.offsetHeight }
  const size = { width: area.clientWidth, height: area.clientHeight }
  dragged = startDrag(icon, event, (delta) => (places[id] = keepInside({ x: from.x + delta.x, y: from.y + delta.y }, box, size)))
}
// con el teclado (detail 0) siempre abre
const tap = (event, id) => (event.detail && dragged()) || open(id)
const place = (id) => places[id] && { translate: `${places[id].x}px ${places[id].y}px` }
const iconOf = (project) => project.icon || '/monitor/icons/proyecto.svg'

// En pantallas angostas o sin WebGL queda el escritorio plano
onMounted(() => {
  if (window.matchMedia('(max-width: 900px)').matches) return
  if (!document.createElement('canvas').getContext('webgl2')) return
  const start = async () => {
    try {
      const { createMonitor } = await import('./scene.js') // three.js solo se descarga aquí
      monitor = await createMonitor(stage.value, screen.value)
      is3d.value = true
    } catch (error) {
      console.warn('Monitor 3D no disponible:', error)
    }
  }
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
})
onUnmounted(() => monitor?.dispose())
</script>

<template>
  <section class="monitor-hero" :class="{ 'is-3d': is3d }">
    <Y2kDecor scene="monitor" />
    <div ref="stage" class="monitor-stage"></div>
    <div class="monitor-flat">
      <div ref="screen" class="os">
        <div class="os-desktop" @keydown.esc="menu = false">
          <!-- el escritorio propiamente: lo que queda por encima de la barra de tareas -->
          <div class="os-work">
            <!-- en columnas; la pantalla 3D es más alta y caben más por columna -->
            <ul class="os-icons" :style="{ '--rows': Math.max(is3d ? 6 : 4, Math.ceil(projects.length / 4)) }">
              <li v-for="project in projects" :key="project.id">
                <button type="button" class="os-icon" :data-id="project.id" :style="place(project.id)"
                  @pointerdown="grab($event, project.id)" @click="tap($event, project.id)">
                  <img :src="iconOf(project)" alt="" draggable="false" />
                  <span>{{ project.name }}</span>
                </button>
              </li>
            </ul>
            <ProjectWindow v-for="item in windows" v-show="!item.minimized" :key="item.id" :project="programOf(item.id)"
              :active="item === active" :style="{ '--slot': item.slot, zIndex: zOf(windows, item) }"
              @raise="raiseWindow(windows, item.id)" @close="close(item.id)" @minimize="item.minimized = true" @open="open" />
            <StartMenu v-if="menu" :programs="projects" @open="open" />
          </div>
          <div class="os-taskbar">
            <button type="button" class="os-start" :aria-expanded="menu" @click="menu = !menu">
              <img src="/monitor/icons/windows.png" alt="" />{{ t('Inicio') }}
            </button>
            <button v-for="item in windows" :key="item.id" type="button" class="os-task" :aria-pressed="item === active" @click="task(item)">
              <img :src="iconOf(programOf(item.id))" alt="" />
              <span>{{ programOf(item.id).name }}</span>
            </button>
            <Tray />
          </div>
        </div>
      </div>
    </div>
    <span class="scroll-down">Scroll down <span class="arrow">&#8595;</span></span>
  </section>
</template>
