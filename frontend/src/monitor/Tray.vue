<script setup>
// Bandeja de la barra de tareas: internet, sonido y fecha y hora.
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { lang, t } from '../shared/i18n.js'
import { monthDays } from './calendar.js'
import { sound } from './sound.js'

const root = ref(null)
const panel = ref('') // la ventanita abierta: 'net', 'sound', 'date' o ninguna
const toggle = (name) => (panel.value = panel.value === name ? '' : name)

const now = ref(new Date())
const online = ref(true)
const locale = lang === 'en' ? 'en-US' : 'es-MX'
const format = (options, date = now.value) => new Intl.DateTimeFormat(locale, options).format(date)
const time = computed(() => format({ hour: 'numeric', minute: '2-digit' }))
const date = computed(() => format({ day: '2-digit', month: '2-digit', year: 'numeric' }))
const longDate = computed(() => format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
const days = computed(() => monthDays(now.value))
// del domingo 7 de enero de 2024 en adelante: una inicial por día
const weekdays = Array.from({ length: 7 }, (_, i) => format({ weekday: 'narrow' }, new Date(2024, 0, 7 + i)))

let clock
const update = () => {
  now.value = new Date()
  online.value = navigator.onLine
}
const outside = (event) => root.value.contains(event.target) || (panel.value = '')
onMounted(() => {
  update()
  clock = setInterval(update, 1000)
  addEventListener('online', update)
  addEventListener('offline', update)
  addEventListener('pointerdown', outside)
})
onUnmounted(() => {
  clearInterval(clock)
  removeEventListener('online', update)
  removeEventListener('offline', update)
  removeEventListener('pointerdown', outside)
})
</script>

<template>
  <div ref="root" class="os-tray" @keydown.esc="panel = ''">
    <button type="button" :aria-label="t('Internet')" :aria-expanded="panel === 'net'" @click="toggle('net')">
      <img src="/img/y2k/globe.png" alt="" :class="{ off: !online }" />
    </button>
    <button type="button" :aria-label="t('Sonido')" :aria-expanded="panel === 'sound'" @click="toggle('sound')">
      <img src="/img/y2k/speaker.png" alt="" />
      <b v-if="sound.muted" aria-hidden="true">×</b>
    </button>
    <button type="button" class="os-clock" :aria-label="t('Fecha y hora')" :aria-expanded="panel === 'date'" @click="toggle('date')">
      <time>{{ time }}</time>
      <small>{{ date }}</small>
    </button>

    <div v-if="panel" class="os-popup y2k-window" role="dialog">
      <strong v-if="panel === 'net'">{{ online ? t('Conectado a Internet') : t('Sin conexión') }}</strong>
      <template v-else-if="panel === 'sound'">
        <label>{{ t('Volumen') }} <input v-model.number="sound.volume" type="range" min="0" max="1" step="0.05" /></label>
        <label><input v-model="sound.muted" type="checkbox" /> {{ t('Silenciar') }}</label>
      </template>
      <template v-else>
        <strong>{{ longDate }}</strong>
        <div class="os-calendar">
          <b v-for="(day, i) in weekdays" :key="`w${i}`">{{ day }}</b>
          <span v-for="(day, i) in days" :key="i" :class="{ today: day === now.getDate() }">{{ day }}</span>
        </div>
      </template>
    </div>
  </div>
</template>
