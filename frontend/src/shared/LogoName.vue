<script setup>
// El nombre rotulado a mano (se cambia en content.json); 6 cuadros de temblor, como un dibujo animado
import content from './i18n.js'
import Frames from './Frames.vue'
import { jitter, layoutName } from './lettering.js'

const words = content.home.logo
const { letters, width, height } = layoutName(words)
const place = (letter, i, frame) => {
  const { dx, dy, rotate } = jitter(i, frame)
  return `translate(${letter.x + dx} ${letter.y + dy}) rotate(${rotate} ${letter.w / 2} 5)`
}
</script>

<template>
  <svg class="logo-text logo-hand" role="img" :aria-label="words.join(' ')" :viewBox="`-2 -4 ${width + 4} ${height + 6}`">
    <Frames v-slot="{ frame }" :count="6" :ms="130">
      <g v-for="(letter, i) in letters" :key="i" :transform="place(letter, i, frame)">
        <path v-if="letter.d" :d="letter.d" />
        <text v-else y="10" font-size="13">{{ letter.char }}</text>
      </g>
    </Frames>
  </svg>
</template>

<style>
.logo-text.logo-hand {
  height: 2.6rem;
  overflow: visible;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.logo-hand text { fill: currentColor; stroke: none; }
</style>
