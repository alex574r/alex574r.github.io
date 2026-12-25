<script setup>
// Puntero al estilo truus.co: cursores gorditos y un globo que sigue al ratón y entra con rebote.
import { onMounted, onUnmounted, ref } from 'vue'
import content from '../i18n.js'
import { elastic, followerKind, followerSpot } from './follower.js'

const cursor = content.cursor
const spring = `linear(${Array.from({ length: 48 }, (_, i) => elastic(i / 47).toFixed(3)).join(', ')})`

const bubble = ref(null)
const look = ref('click') // se queda con el último mientras se encoge
const on = ref(false)

const move = (event) => {
  const [x, y] = followerSpot(event.clientX, event.clientY)
  bubble.value.style.translate = `${x}px ${y}px`
}
const over = (event) => {
  const kind = followerKind(event.target)
  if (kind) look.value = kind
  on.value = !!kind
}
const leave = () => (on.value = false)

onMounted(() => {
  // con el dedo no hay puntero que seguir
  if (!cursor.visible || !matchMedia('(pointer: fine)').matches) return
  document.documentElement.classList.add('truus-cursor')
  addEventListener('mousemove', move)
  document.addEventListener('mouseover', over)
  document.documentElement.addEventListener('mouseleave', leave)
})
onUnmounted(() => {
  removeEventListener('mousemove', move)
  globalThis.document?.removeEventListener('mouseover', over)
  globalThis.document?.documentElement.removeEventListener('mouseleave', leave)
})
</script>

<template>
  <div v-if="cursor.visible" ref="bubble" class="follower" :class="[`is-${look}`, { on }]" :style="{ '--spring': spring }" aria-hidden="true">
    <span class="follower-pop">
      <svg v-if="look === 'view'" viewBox="0 0 100 100">
        <path d="M50 2Q63.5 26.6 91.6 26Q77 50 91.6 74Q63.5 73.4 50 98Q36.5 73.4 8.4 74Q23 50 8.4 26Q36.5 26.6 50 2Z" />
      </svg>
      <b>{{ look === 'view' ? cursor.view_label : cursor.click_label }}</b>
    </span>
  </div>
</template>

<style>
html.truus-cursor { cursor: url('/cursor/default.svg') 3 2, auto; }
html.truus-cursor :is(a, button, summary, label[for], [role='switch'], input[type='range']) { cursor: url('/cursor/pointer.svg') 12 3, pointer !important; }
html.truus-cursor :is(textarea, input:not([type='range'], [type='checkbox'])) { cursor: url('/cursor/text.svg') 11 15, text; }

.follower {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10000;
  pointer-events: none;
  transition: translate 0.5s cubic-bezier(0.215, 0.61, 0.355, 1);
}
.follower-pop {
  position: relative;
  display: grid;
  place-items: center;
  color: #000;
  white-space: nowrap;
  font: 700 17px/1.2 'Inter', sans-serif;
  transform-origin: left center;
  opacity: 0;
  scale: 0;
  rotate: -30deg;
  transition: scale 0.3s ease-in-out, rotate 0.3s ease-in-out, opacity 0.3s;
}
.follower.on .follower-pop {
  opacity: 1;
  scale: 1;
  rotate: 0deg;
  transition: scale 1.7s var(--spring), rotate 1.7s var(--spring), opacity 0.1s;
}
.follower.is-click .follower-pop { padding: 6px 11px 4px; background: #f0befa; border-radius: 50px 50px 50px 0; }
.follower.is-view .follower-pop { width: 84px; height: 84px; transform-origin: center; }
.follower-pop svg { position: absolute; inset: 0; fill: #e6fab9; }
.follower-pop b { position: relative; }
@media (prefers-reduced-motion: reduce) {
  .follower, .follower-pop, .follower.on .follower-pop { transition: none; }
}
</style>
