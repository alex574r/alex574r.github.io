<script setup>
import { h } from 'vue'
import icons from './icons.js'

const props = defineProps({ name: String, size: [String, Number] })
const render = () => {
  const icon = icons[props.name] ?? icons.link
  const size = props.size ? { width: props.size, height: props.size } : {}
  return h('svg', { ...icon.attrs, ...size }, icon.shapes.map(([tag, attrs]) => h(tag, attrs)))
}
</script>

<template>
  <render />
</template>
