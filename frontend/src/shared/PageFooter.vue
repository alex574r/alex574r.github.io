<script setup>
// Pie de las páginas de Software y Arte (mismo marcado en las dos)
import SvgIcon from './SvgIcon.vue'
import LogoName from './LogoName.vue'
import Y2kDecor from './y2k/Y2kDecor.vue'

defineProps({ nav: Array, socials: Array, copy: String })
</script>

<template>
  <footer class="footer">
    <Y2kDecor scene="footer" />
    <div class="container">
      <div class="footer-inner">
        <a href="/index.html" class="nav-logo footer-logo">
          <LogoName />
        </a>
        <nav class="footer-nav">
          <a v-for="link in nav" :key="link.href" :href="link.href">{{ link.label }}</a>
        </nav>
        <div class="footer-social">
          <a v-for="s in socials" :key="s.href" :href="s.href" :aria-label="s.label" :target="s.href.startsWith('mailto:') ? undefined : '_blank'">
            <SvgIcon :name="s.icon" />
          </a>
        </div>
      </div>
      <p class="footer-copy">{{ copy }}</p>
    </div>
  </footer>
</template>
