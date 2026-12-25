<script setup>
// Menú Inicio, como el de Windows 98: el administrador de programas y todos los programas.
import { t } from '../shared/i18n.js'

defineProps({ programs: { type: Array, required: true } })
defineEmits(['open'])
</script>

<template>
  <nav class="os-start-menu" :aria-label="t('Inicio')">
    <span class="os-start-band" aria-hidden="true">{{ t('Portafolio') }}</span>
    <!-- data-lenis-prevent: si no caben todos, la rueda desplaza el menú y no la página -->
    <ul data-lenis-prevent>
      <li class="os-start-main">
        <button type="button" @click="$emit('open', 'manager')">
          <img src="/img/y2k/programs.png" alt="" />{{ t('Portafolio de proyectos') }}
        </button>
      </li>
      <li v-for="program in programs" :key="program.id">
        <button type="button" @click="$emit('open', program.id)">
          <img :src="program.icon || '/monitor/icons/proyecto.svg'" alt="" />{{ program.name }}
        </button>
      </li>
    </ul>
  </nav>
</template>
