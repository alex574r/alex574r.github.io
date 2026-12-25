<script setup>
// Adornos Y2K de una sección: iconos y ventanitas que flotan detrás del contenido. No se pueden pulsar.
import content from '../i18n.js'
import PixelIcon from './PixelIcon.vue'
import { SCENES } from './scenes.js'

defineProps({ scene: String })
const y2k = content.y2k
</script>

<template>
  <div v-if="y2k.visible" class="y2k-decor" aria-hidden="true">
    <div v-for="(item, i) in SCENES[scene]" :key="i" class="y2k-item" :class="{ 'y2k-wide': item.wide }"
      :style="{ ...item.at, width: `${item.size}px`, animationDelay: `${i * -0.7}s` }">
      <PixelIcon v-if="item.icon" :name="item.icon" />
      <div v-else class="y2k-window">
        <div class="y2k-bar">
          <span>{{ item.window === 'loading' ? y2k.loading_title : y2k.message_title }}</span>
          <i>_</i><i>□</i><i>×</i>
        </div>
        <div v-if="item.window === 'loading'" class="y2k-body">
          <PixelIcon name="hourglass" />
          <div class="y2k-progress"><div></div></div>
        </div>
        <div v-else class="y2k-body y2k-message">
          <PixelIcon name="computer" />
          <p>{{ y2k.message_text }}</p>
          <span class="y2k-ok">OK</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
:where(:has(> .y2k-decor)) { position: relative; }
.y2k-decor {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  text-align: left;
}
/* el contenido de la sección queda por encima */
.y2k-decor ~ .container, .y2k-decor ~ .footer-inner { position: relative; z-index: 1; }
.y2k-item { position: absolute; animation: y2k-float 3.4s steps(7) infinite; }
.y2k-item > .pixel-icon { display: block; width: 100%; height: auto; filter: drop-shadow(3px 3px 0 rgba(0, 0, 0, 0.18)); }
.footer .y2k-item > .pixel-icon { filter: drop-shadow(1px 1px 0 #fff) drop-shadow(-1px -1px 0 #fff); }
@keyframes y2k-float {
  50% { transform: translateY(-9px); }
}

.y2k-window {
  font: 12px/1.35 'IBM Plex Mono', monospace;
  color: #1b1b2f;
  background: #d9dbe4;
  border: 2px solid;
  border-color: #fff #1b1b2f #1b1b2f #fff;
  box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.18);
}
.y2k-bar {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 3px 4px 3px 7px;
  color: #fff;
  font-weight: 700;
  background: linear-gradient(90deg, #000080, #1084d0); /* azul clásico de Windows 98 */
}
.y2k-bar span { flex: 1; overflow: hidden; white-space: nowrap; }
.y2k-bar i {
  width: 14px;
  height: 14px;
  font-style: normal;
  font-size: 11px;
  line-height: 12px;
  text-align: center;
  color: #1b1b2f;
  background: #d9dbe4;
  border: 1px solid;
  border-color: #fff #1b1b2f #1b1b2f #fff;
}
.y2k-body { display: flex; align-items: center; gap: 8px; padding: 10px; }
.y2k-body .pixel-icon { flex-shrink: 0; width: auto; height: 28px; }
.y2k-message { flex-wrap: wrap; justify-content: center; }
.y2k-message p { flex: 1; margin: 0; }
.y2k-ok {
  padding: 1px 18px;
  border: 2px solid;
  border-color: #fff #1b1b2f #1b1b2f #fff;
}
.y2k-progress { flex: 1; height: 14px; padding: 2px; background: #fff; border: 1px solid #7d8296; }
.y2k-progress div {
  height: 100%;
  background: repeating-linear-gradient(90deg, #e95e3f 0 7px, transparent 7px 9px);
  animation: y2k-load 3s steps(10) infinite;
}
@keyframes y2k-load {
  from { width: 0; }
  to { width: 100%; }
}

@media (max-width: 900px) {
  .y2k-wide { display: none; }
}
@media (max-width: 600px) {
  .y2k-item { scale: 0.7; }
}
@media (prefers-reduced-motion: reduce) {
  .y2k-item, .y2k-progress div { animation: none; }
}
</style>
