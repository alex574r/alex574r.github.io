<script setup>
// Icono de computadora (Windows 95/98 y compañía), recortado de una imagen (public/img/y2k/).
import content from '../i18n.js'

defineProps({ name: String })
const shown = content.y2k.visible
</script>

<template>
  <img v-if="shown" class="pixel-icon" :src="`/img/y2k/${name}.png`" alt="" loading="lazy" />
</template>

<style>
/* junto a un título de sección */
.title-icon {
  display: inline-block;
  width: auto;
  height: 0.95em;
  margin-right: 0.35em;
  vertical-align: -0.1em;
}
/* en Arte la etiqueta de la sección va en la misma línea */
.section-tag:has(+ .section-title > .title-icon) { margin-right: 0.8em; }
</style>
