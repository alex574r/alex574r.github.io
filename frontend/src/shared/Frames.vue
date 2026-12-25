<script setup>
// Animación cuadro a cuadro dentro de un SVG: pinta `count` grupos y muestra uno cada `ms`
defineProps({ count: Number, ms: Number })
</script>

<template>
  <g v-for="n in count" :key="n" class="frame" :display="n === 1 ? 'inline' : 'none'">
    <animate attributeName="display" values="inline;none" :keyTimes="`0;${1 / count}`" calcMode="discrete"
      :dur="`${(count * ms) / 1000}s`" :begin="`${((n - 1 - count) * ms) / 1000}s`" repeatCount="indefinite" />
    <slot :frame="n - 1" />
  </g>
</template>

<style>
/* quieto en el primer cuadro */
@media (prefers-reduced-motion: reduce) {
  .frame { display: none; }
  .frame:first-of-type { display: inline; }
}
</style>
