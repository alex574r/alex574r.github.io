<script setup>
// Lente de vidrio sobre la opción actual del menú. Va dentro de .nav-links, después de los enlaces.
// Sigue la sección a la vista, el puntero y el arrastre; el texto de debajo se ve teñido y ampliado.
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { vGlass } from '../glass/vGlass.js'
import { deform, nearest, sectionInView, spring } from '../glass/lens.js'

const props = defineProps({ links: Array, activeHref: String })

// Como en Convx: la lente solo refracta mientras se mueve, y menos que la barra
const lensGlass = (glass) => ({ blur: 0, saturation: 1.2, bevel: glass.bevel * 0.35, amount: glass.amount * 0.42 })

const ink = ref(null)
const zoom = ref(null)
const lens = ref(null)
const boxes = ref([]) // posición de cada enlace dentro del menú

const x = spring(0, 420, 0.78, 0.1) // centro
const w = spring(0, 420, 0.85, 0.1) // ancho
const press = spring(1, 260, 0.55, 0.002) // cuánto se infla

let bar = null
let anchors = []
let hover = -1
let held = -1 // tras un clic, mientras la página se desplaza
let holdTimer
let start = null
let dragX = null
let shown = -1
let frameId = 0
let last = 0
let observer = null
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function current() {
  if (props.activeHref) return props.links.findIndex((l) => l.href === props.activeHref)
  const tops = props.links.map((l) =>
    document.getElementById(l.href.startsWith('#') ? l.href.slice(1) : '')?.getBoundingClientRect().top ?? null)
  const atBottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  return sectionInView(tops, innerHeight * 0.45, atBottom)
}

function measure() {
  anchors = [...bar.querySelectorAll(':scope > .nav-link, :scope > .nav-item-wrap > .nav-link')]
  // en el menú vertical del móvil no hay lente
  const row = bar.offsetWidth > 0 && getComputedStyle(bar).flexDirection === 'row'
  bar.classList.toggle('has-lens', row)
  boxes.value = row
    ? anchors.map((a) => ({ x: a.offsetLeft, y: a.offsetTop, w: a.offsetWidth, h: a.offsetHeight, label: a.textContent }))
    : []
}

function update() {
  if (!bar || !lens.value) return
  const index = dragX !== null ? nearest(boxes.value, dragX) : hover >= 0 ? hover : held >= 0 ? held : current()
  const box = boxes.value[index]
  lens.value.style.opacity = ink.value.style.opacity = box ? 1 : 0
  if (!box) {
    shown = -1
    anchors.forEach((a) => (a.style.maskImage = ''))
    return
  }
  x.target = dragX !== null ? Math.min(Math.max(dragX, boxes.value[0].x), bar.offsetWidth) : box.x + box.w / 2
  w.target = box.w
  if (shown < 0) {
    // aparece en su sitio, inflada
    x.snap()
    w.snap()
    press.value = 1.3
  }
  shown = index
  lens.value.style.width = `${box.w}px`
  lens.value.style.height = `${box.h}px`
  if (still()) {
    x.snap()
    w.snap()
    press.snap(1)
    return draw()
  }
  wake()
}

function draw() {
  const box = boxes.value[shown]
  if (!box) return
  const bend = deform(x.velocity)
  const width = w.value * (1 + (press.value - 1) / 2) * bend.x // a lo ancho se infla la mitad
  const height = box.h * press.value * bend.y
  const cx = x.value
  const cy = box.y + box.h / 2
  const left = cx - width / 2
  const right = cx + width / 2
  const pressed = Math.min(Math.max((press.value - 1) / 0.3, 0), 1)

  lens.value.style.transform = `translate(${cx - box.w / 2}px, ${box.y}px) scale(${width / box.w}, ${height / box.h})`
  lens.value.style.setProperty('--press', pressed)
  lens.value.classList.toggle('pressed', pressed > 0.2)
  ink.value.style.clipPath =
    `inset(${cy - height / 2}px ${bar.offsetWidth - right}px ${bar.offsetHeight - cy - height / 2}px ${left}px round 999px)`
  zoom.value.style.transformOrigin = `${cx}px ${cy}px`
  zoom.value.style.transform = `scale(${1 + 0.18 * pressed})`
  // el texto original se recorta donde está la lente, para que no se vea doble
  anchors.forEach((a, i) => {
    const l = left - boxes.value[i].x
    const r = right - boxes.value[i].x
    a.style.maskImage = `linear-gradient(90deg, #000 ${l}px, transparent ${l}px ${r}px, #000 ${r}px)`
  })
}

function frame(now) {
  const dt = (now - last) / 1000
  last = now
  press.target = dragX !== null || Math.abs(x.target - x.value) > 6 ? 1.3 : 1
  x.step(dt)
  w.step(dt)
  press.step(dt)
  draw()
  frameId = x.settled && w.settled && press.settled ? 0 : requestAnimationFrame(frame)
}

function wake() {
  if (frameId) return
  last = performance.now()
  frameId = requestAnimationFrame(frame)
}

const linkIndex = (event) => anchors.indexOf(event.target.closest('.nav-link'))

const listeners = {
  pointerover(event) {
    if (event.pointerType !== 'mouse' || linkIndex(event) < 0) return
    hover = linkIndex(event)
    update()
  },
  pointerleave() {
    hover = -1
    update()
  },
  pointerdown(event) {
    if (event.button === 0 && boxes.value.length) start = event.clientX
  },
  pointermove(event) {
    if (start === null || (dragX === null && Math.abs(event.clientX - start) < 6)) return
    bar.setPointerCapture(event.pointerId)
    dragX = event.clientX - bar.getBoundingClientRect().left
    update()
  },
  pointerup() {
    const index = dragX === null ? -1 : nearest(boxes.value, dragX)
    start = dragX = null
    if (index >= 0) anchors[index].click() // soltar elige la opción
  },
  pointercancel() {
    start = dragX = null
    update()
  },
  click(event) {
    const index = linkIndex(event)
    if (index < 0) return
    if (props.links[index].href.startsWith('#')) {
      held = index
      clearTimeout(holdTimer)
      holdTimer = setTimeout(release, 1000)
    } else {
      // otra página: la lente sale desde aquí cuando cargue
      sessionStorage.setItem('navLens', props.activeHref ?? '')
    }
    hover = -1
    update()
  },
  dragstart: (event) => event.preventDefault(),
}

function release() {
  held = -1
  update()
}

watch(() => props.links, () => requestAnimationFrame(() => { measure(); update() }))

onMounted(() => {
  bar = ink.value.parentElement
  for (const [name, handler] of Object.entries(listeners)) bar.addEventListener(name, handler)
  addEventListener('scroll', update, { passive: true })
  addEventListener('scrollend', release)
  observer = new ResizeObserver(() => {
    measure()
    requestAnimationFrame(update)
  })
  observer.observe(bar)
  measure()
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const from = props.links.findIndex((l) => l.href === sessionStorage.getItem('navLens'))
      sessionStorage.removeItem('navLens')
      if (boxes.value[from]) {
        hover = from
        update()
        hover = -1
      }
      update()
    })
  })
})

onUnmounted(() => {
  cancelAnimationFrame(frameId)
  clearTimeout(holdTimer)
  observer?.disconnect()
  removeEventListener('scroll', update)
  removeEventListener('scrollend', release)
})
</script>

<template>
  <div ref="ink" class="nav-lens-ink" aria-hidden="true">
    <div ref="zoom" class="nav-lens-zoom">
      <span v-for="(box, i) in boxes" :key="i" class="nav-link nav-lens-label"
        :style="{ left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` }">{{ box.label }}</span>
    </div>
  </div>
  <div ref="lens" v-glass="lensGlass" class="nav-lens" aria-hidden="true"></div>
</template>

<style>
.navbar .nav-links.has-lens { position: relative; touch-action: pan-y; user-select: none; }
.nav-lens-ink, .nav-lens {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s;
}
.nav-lens-ink { inset: 0; }
.nav-lens-zoom { position: absolute; inset: 0; }
.navbar .nav-links .nav-lens-ink .nav-lens-label {
  position: absolute;
  box-sizing: border-box;
  white-space: nowrap;
  background: none;
  color: var(--c-primary, var(--accent, #e95e3f));
}
/* en reposo es una pastilla teñida; al moverse se aclara y le salen reflejos y sombra */
.nav-lens {
  --press: 0;
  --lens-tint: #000;
  left: 0;
  top: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--lens-tint) calc(9% - var(--press) * 7%), transparent);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, calc(0.2 + var(--press) * 0.4)),
    inset 1.5px 2px 1px -1px rgba(255, 255, 255, 0.75),
    inset -1.5px -2px 1px -1px rgba(255, 255, 255, 0.4),
    inset 0 -3px 8px rgba(0, 0, 0, calc(var(--press) * 0.14)),
    0 calc(var(--press) * 6px) calc(var(--press) * 16px) rgba(0, 0, 0, calc(var(--press) * 0.22));
}
.nav-lens.pressed { backdrop-filter: var(--glass-filter, none); }
/* la lente sustituye al fondo de la opción activa o bajo el puntero */
.navbar .nav-links.has-lens > .nav-link,
.navbar .nav-links.has-lens .nav-item-wrap > .nav-link { background: transparent; }
.navbar .nav-links.has-lens .nav-link::after { display: none; }
.nav-links:not(.has-lens) > .nav-lens-ink,
.nav-links:not(.has-lens) > .nav-lens { display: none; }
</style>
