<script setup>
// Entrada de la portada: saludo tecleado, nombre que sube y muñeco que saluda con el rostro dibujado
import { onMounted, ref } from 'vue'
import Frames from '../shared/Frames.vue'

const props = defineProps({ intro: Object, next: String })
const typed = ref('')
const ready = ref(false)
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))

// El saludo, en 9 cuadros: [mano x, mano y, giro, control 1, control 2, ancho del barrido]
const SHOULDER = '1375 1680'
const HAND = { rx: 105, ry: 160 }
const poses = [
  [2060, 500, 0, 1780, 1600, 2200, 1100, 0],
  [1990, 485, -14, 1830, 1590, 2260, 1020, 0],
  [1880, 510, -36, 1880, 1580, 2290, 880, 150],
  [1840, 540, -42, 1860, 1580, 2250, 930, 0],
  [1900, 505, -30, 1850, 1580, 2250, 980, 0],
  [2010, 485, -10, 1830, 1580, 2290, 930, 160],
  [2100, 500, 6, 1780, 1600, 2240, 1020, 130],
  [2140, 540, 16, 1730, 1630, 2200, 1120, 90],
  [2110, 510, 8, 1760, 1620, 2200, 1120, 0],
].map(([x, y, turn, ax, ay, bx, by, smear]) => {
  const angle = (turn * Math.PI) / 180
  // el brazo llega a la base de la mano
  const end = `${Math.round(x - Math.sin(angle) * HAND.ry)} ${Math.round(y + Math.cos(angle) * HAND.ry)}`
  const arm = `M${SHOULDER}C${ax} ${ay} ${bx} ${by} ${end}`
  // en los cuadros rápidos el brazo se "barre": una media luna rellena
  return { x, y, turn, arm, smear: smear && `${arm}C${bx - smear} ${by + smear / 3} ${ax - smear / 2} ${ay} ${SHOULDER}Z` }
})

onMounted(async () => {
  // quien pide menos movimiento, o llega a una sección concreta, no espera al saludo
  if (location.hash || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typed.value = props.intro.greeting
  } else {
    await sleep(250)
    for (const char of props.intro.greeting) {
      typed.value += char
      await sleep(char === ' ' ? 270 : 100)
    }
    await sleep(250)
  }
  ready.value = true
})
</script>

<template>
  <section id="inicio" class="intro" :class="{ ready }">
    <h1 class="intro-title" :aria-label="`${intro.greeting} ${intro.name}`">
      <span class="intro-greeting" aria-hidden="true">{{ typed }}<span class="intro-caret"></span></span>
      <span class="intro-name" aria-hidden="true">{{ intro.name }}</span>
    </h1>

    <div class="intro-figure boil" aria-hidden="true">
      <svg viewBox="-580 -30 2880 2190" preserveAspectRatio="xMidYMax meet">
        <image :href="intro.face" width="1656" height="1183" />
        <g fill="none" stroke="#fff" stroke-width="55" stroke-linecap="round" stroke-linejoin="round">
          <path d="M815 1190C805 1260 815 1340 848 1398" />
          <path d="M150 2200C240 1730 500 1400 840 1400C1180 1400 1470 1650 1600 2200" />
          <Frames v-slot="{ frame }" :count="9" :ms="70">
            <path :d="poses[frame].arm" />
            <path v-if="poses[frame].smear" :d="poses[frame].smear" fill="#fff" />
            <ellipse :cx="poses[frame].x" :cy="poses[frame].y" :rx="HAND.rx" :ry="HAND.ry" :transform="`rotate(${poses[frame].turn} ${poses[frame].x} ${poses[frame].y})`" />
          </Frames>
        </g>
      </svg>
    </div>

    <a class="intro-scroll" :href="next" :aria-label="intro.scroll_label">
      <span aria-hidden="true">↓ </span>
      <span v-for="(letter, i) in intro.scroll_label" :key="i" class="intro-letter" :style="{ animationDelay: `${i * 0.1}s` }" aria-hidden="true">{{ letter }}</span>
    </a>
  </section>
</template>

<style>
.intro {
  position: relative;
  height: 100vh;
  height: 100svh;
  min-height: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: clamp(96px, 16vh, 200px);
  overflow: hidden;
  background: var(--c-dark);
  color: var(--c-light);
  text-align: center;
}
.intro-title { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
.intro-greeting {
  min-height: 1.4em;
  font-family: var(--font-mono);
  font-size: clamp(1.5rem, 4vw, 3rem);
  font-weight: 500;
  letter-spacing: 0.1em;
  line-height: 1.4;
  white-space: pre;
}
.intro-caret {
  display: inline-block;
  width: 3px;
  height: 1em;
  margin-left: 4px;
  vertical-align: text-bottom;
  background: currentColor;
  animation: intro-blink 1s steps(1) infinite;
}
.intro-name {
  font-family: var(--font);
  font-size: clamp(3rem, 12vw, 8.5rem);
  font-weight: 800;
  line-height: 1;
}
.intro-figure { flex: 1; width: 100%; min-height: 0; margin-top: 1rem; }
.intro-figure svg { display: block; width: 100%; height: 100%; }

.intro-scroll {
  position: absolute;
  right: 4vw;
  bottom: 6vh;
  font-family: var(--font-mono);
  font-size: 1rem;
  letter-spacing: 0.2em;
  color: rgba(207, 207, 207, 0.6);
}
.intro-letter { display: inline-block; animation: intro-hop 1.6s ease-in-out infinite; }

/* escondido hasta que termina el saludo */
.intro-name { opacity: 0; transform: translateY(200px); }
.intro-figure { opacity: 0; transform: translateY(100px); }
.intro-scroll { opacity: 0; }
.intro.ready .intro-name,
.intro.ready .intro-figure { opacity: 1; transform: none; }
.intro.ready .intro-name { transition: transform 0.7s cubic-bezier(0.2, 1.2, 0.6, 1), opacity 0.5s; }
.intro.ready .intro-figure { transition: transform 1.2s cubic-bezier(0.4, 1.25, 0.6, 1), opacity 0.5s; }
.intro.ready .intro-scroll { opacity: 1; transition: opacity 0.7s 0.7s; }

@keyframes intro-blink { 50% { opacity: 0; } }
@keyframes intro-hop { 0%, 60%, 100% { transform: none; } 30% { transform: translateY(-5px); } }

@media (max-width: 600px) {
  .intro { padding-top: 26vh; }
  .intro-figure svg { width: 118%; margin-left: -18%; }
  .intro-scroll { right: 10px; bottom: 14px; font-size: 0.7rem; letter-spacing: 0.08em; }
}
@media (prefers-reduced-motion: reduce) {
  .intro-caret, .intro-letter { animation: none; }
  .intro.ready * { transition: none !important; }
}
</style>
