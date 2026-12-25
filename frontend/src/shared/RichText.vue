<script setup>
import { boldSegments } from './content.js'
defineProps({ text: String })
</script>

<template>
  <template v-for="(part, i) in boldSegments(text)" :key="i">
    <strong v-if="part.bold">{{ part.text }}</strong>
    <template v-else>{{ part.text }}</template>
  </template>
</template>
