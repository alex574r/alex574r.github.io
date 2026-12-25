<script setup>
// Ajustes del vidrio líquido para quien visita; se guardan en su navegador.
import { onMounted, onUnmounted, reactive } from 'vue'
import content, { t } from './i18n.js'
import { mergeGlass, SLIDERS, SWITCHES } from '../glass/settings.js'
import { setGlass, vGlass } from '../glass/vGlass.js'

const props = defineProps({ open: Boolean })
const emit = defineEmits(['close'])
const KEY = 'glass'
const settings = reactive(mergeGlass(content.glass, null))
const refracts = typeof window === 'undefined' || !!window.chrome

// localStorage puede estar bloqueado: entonces los ajustes duran lo que dure la página
function stored(use) {
  try {
    return use(localStorage)
  } catch {
    return null
  }
}

function change(key, value) {
  settings[key] = value
  setGlass(settings)
  stored((s) => s.setItem(KEY, JSON.stringify(settings)))
}

function reset() {
  stored((s) => s.removeItem(KEY))
  Object.assign(settings, content.glass)
  setGlass(settings)
}

const escape = (event) => event.key === 'Escape' && emit('close')
const outside = (event) => props.open && !event.target.closest('.glass-panel, .glass-toggle') && emit('close')

onMounted(() => {
  Object.assign(settings, mergeGlass(content.glass, stored((s) => JSON.parse(s.getItem(KEY)))))
  setGlass(settings)
  addEventListener('keydown', escape)
  addEventListener('pointerdown', outside)
})
onUnmounted(() => {
  removeEventListener('keydown', escape)
  removeEventListener('pointerdown', outside)
})
</script>

<template>
  <div v-if="open" v-glass class="glass-panel" role="dialog" :aria-label="t('Vidrio líquido')">
    <p class="glass-title">{{ t('Vidrio líquido') }}</p>
    <label v-for="slider in SLIDERS" :key="slider.key" class="glass-row">
      <span>{{ t(slider.label) }}</span>
      <output>{{ settings[slider.key] }}</output>
      <input type="range" :min="slider.min" :max="slider.max" :step="slider.step" :value="settings[slider.key]"
        @input="change(slider.key, Number($event.target.value))">
    </label>
    <label v-for="item in SWITCHES" :key="item.key" class="glass-row">
      <span>{{ t(item.label) }}</span>
      <input type="checkbox" role="switch" :checked="settings[item.key]" @change="change(item.key, $event.target.checked)">
    </label>
    <p v-if="!refracts" class="glass-note">{{ t('La refracción solo se ve en Chrome y Edge.') }}</p>
    <button type="button" class="glass-reset" @click="reset">{{ t('Restablecer') }}</button>
  </div>
</template>

<style>
.navbar .glass-toggle {
  flex-shrink: 0;
  margin-left: -28px;
  padding: 0;
  background: none;
  border: 0;
  cursor: pointer;
}
.glass-panel {
  position: fixed;
  z-index: 1001;
  top: 84px;
  right: max(16px, calc((100vw - var(--max-w, 1100px)) / 2 + 16px));
  box-sizing: border-box;
  width: min(300px, calc(100vw - 32px));
  max-height: calc(100svh - 100px);
  overflow: auto;
  padding: 18px 20px;
  border-radius: 24px;
  color: #fff;
  font-size: 0.85rem;
  text-align: left;
  background: rgba(20, 20, 20, 0.6);
  backdrop-filter: var(--glass-filter, blur(calc(var(--glass-blur, 3px) * 4)) saturate(var(--glass-saturation, 2)));
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18), inset 1.5px 2px 1px -1px rgba(255, 255, 255, 0.6),
    0 16px 40px rgba(0, 0, 0, 0.3);
}
.glass-title { margin: 0 0 6px; font-size: 1rem; font-weight: 700; }
.glass-row {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 2px 12px;
  padding: 8px 0;
  cursor: pointer;
}
.glass-row output { opacity: 0.65; font-variant-numeric: tabular-nums; }
.glass-row input { accent-color: #e95e3f; cursor: pointer; }
.glass-row input[type='range'] { grid-column: 1 / -1; width: 100%; }
/* interruptor como el de Convx */
.glass-row input[role='switch'] {
  appearance: none;
  width: 40px;
  height: 22px;
  margin: 0;
  border-radius: 999px;
  background: radial-gradient(circle at 11px 50%, #fff 8px, transparent 9px) rgba(255, 255, 255, 0.2);
  transition: background-color 0.2s;
}
.glass-row input[role='switch']:checked {
  background: radial-gradient(circle at 29px 50%, #fff 8px, transparent 9px) #e95e3f;
}
.glass-note { margin: 6px 0; opacity: 0.7; font-size: 0.75rem; }
.glass-reset {
  width: 100%;
  margin-top: 8px;
  padding: 8px;
  border: 0;
  border-radius: 999px;
  color: #fff;
  background: rgba(255, 255, 255, 0.14);
  cursor: pointer;
}
.glass-reset:hover { background: rgba(255, 255, 255, 0.24); }
@media (max-width: 600px) {
  .navbar .glass-toggle { margin-left: auto; margin-right: -8px; }
  .navbar .nav-toggle { margin-left: 0; }
}
</style>
