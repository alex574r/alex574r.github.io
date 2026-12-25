<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import SvgIcon from './SvgIcon.vue'
import BoilFilter from './BoilFilter.vue'
import LogoName from './LogoName.vue'
import NavLens from './NavLens.vue'
import GlassPanel from './GlassPanel.vue'
import Follower from './cursor/Follower.vue'
import { vGlass } from '../glass/vGlass.js'
import { lang, switchLang, t } from './i18n.js'

const props = defineProps({
  links: Array,
  socials: Array,
  homeHref: String,
  activeHref: String,
  activeClass: { type: String, default: 'active' },
  toggleLabel: { type: String, default: () => t('Abrir menú') },
  wrap: Boolean, // Inicio envuelve cada enlace; Arte y Software no
  darkUntil: String, // id de la última pantalla oscura: hasta pasarla, la barra sigue en reposo
})

// la barra curva menos que el resto del vidrio: así los extremos no deforman lo de abajo
const navGlass = (glass) => ({ bevel: glass.bevel * 0.6, amount: glass.amount * 0.6 })

// el botón se desliza antes de recargar en el otro idioma
const english = ref(lang === 'en')
const toggleLang = () => {
  english.value = !english.value
  setTimeout(switchLang, 220)
}

const scrolled = ref(false)
const glassOpen = ref(false)
const open = ref(false)
const onScroll = () => {
  const dark = props.darkUntil && document.getElementById(props.darkUntil)
  scrolled.value = window.scrollY > (dark ? dark.offsetTop + dark.offsetHeight - 90 : 40)
}
onMounted(() => {
  window.addEventListener('scroll', onScroll)
  onScroll()
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
const external = (href) => !href.startsWith('mailto:')
</script>

<template>
  <nav v-glass="navGlass" class="navbar" :class="{ scrolled, 'menu-open': open, crowded: links.length > 3 }">
    <BoilFilter />
    <div class="nav-container">
      <a :href="homeHref" class="nav-logo">
        <LogoName />
      </a>
      <div class="nav-links" :class="{ open }">
        <!-- --i: el turno de cada opción al abrir el menú del móvil -->
        <template v-for="(link, i) in links" :key="link.href">
          <div v-if="wrap" class="nav-item-wrap">
            <a :href="link.href" class="nav-link" :style="{ '--i': i }" @click="open = false">{{ link.label }}</a>
          </div>
          <a v-else :href="link.href" class="nav-link" :class="{ [activeClass]: link.href === activeHref }" :style="{ '--i': i }" @click="open = false">{{ link.label }}</a>
        </template>
        <NavLens :links="links" :active-href="activeHref" />
      </div>
      <div class="nav-social">
        <a v-for="s in socials" :key="s.href" :href="s.href" class="nav-social-link" :aria-label="s.label" :target="external(s.href) ? '_blank' : undefined">
          <SvgIcon :name="s.icon" />
        </a>
      </div>
      <button type="button" class="nav-social-link glass-toggle" :aria-label="t('Ajustar el vidrio líquido')" :aria-expanded="glassOpen" @click="glassOpen = !glassOpen">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.6" /><circle cx="8" cy="17" r="2.6" />
        </svg>
      </button>
      <button type="button" class="nav-social-link lang-switch" role="switch" :aria-checked="english" aria-label="English"
        :title="english ? 'Cambiar a español' : 'Switch to English'" @click="toggleLang">
        <span>ES</span><span>EN</span>
      </button>
      <button class="nav-toggle" :class="{ active: open }" :aria-label="toggleLabel" :aria-expanded="open" @click="open = !open">
        <span></span><span></span><span></span>
      </button>
    </div>
  </nav>
  <!-- fuera de la barra: dentro, su desenfoque no vería la página -->
  <GlassPanel :open="glassOpen" @close="glassOpen = false" />
  <Follower />
</template>

<style>
/* Borde de la barra, igual en las tres páginas: contorno fino, un filo de luz arriba y sombra amplia y suave */
nav.navbar.scrolled {
  border: 1px solid rgba(20, 20, 20, 0.07);
  border-radius: 999px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 10px 30px -14px rgba(20, 20, 20, 0.22);
}
/* switch de idioma: la pastilla naranja marca el activo */
.navbar .lang-switch {
  position: relative;
  flex-shrink: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  width: 56px;
  height: 26px;
  margin-left: -24px;
  padding: 0;
  border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
  border-radius: 999px;
  background: none;
  font: 600 10px/1 'IBM Plex Mono', monospace;
  cursor: pointer;
}
.navbar .lang-switch::before {
  content: '';
  position: absolute;
  top: 2px;
  bottom: 2px;
  left: 2px;
  width: calc(50% - 2px);
  border-radius: 999px;
  background: #e95e3f;
  transition: transform 0.2s;
}
.navbar .lang-switch[aria-checked='true']::before { transform: translateX(100%); }
.navbar .lang-switch span { position: relative; text-align: center; }
.navbar .lang-switch[aria-checked='false'] span:first-child,
.navbar .lang-switch[aria-checked='true'] span:last-child { color: #fff; }
/* entre tableta y escritorio se aprieta para que todo quepa dentro */
@media (min-width: 601px) and (max-width: 1023px) {
  .navbar .nav-container { gap: 16px; padding: 0 20px; }
  .navbar .nav-link { padding-left: 10px; padding-right: 10px; }
  .navbar .glass-toggle { margin-left: -12px; }
  .navbar .lang-switch { margin-left: -8px; }
}
/* con cuatro enlaces no caben además las redes (están en contacto y en el pie) */
@media (min-width: 601px) and (max-width: 860px) {
  .navbar.crowded .nav-social { display: none; }
  .navbar.crowded .glass-toggle { margin-left: 0; }
  .navbar .nav-container { gap: 10px; padding: 0 14px; }
  .navbar .nav-link { padding-left: 7px; padding-right: 7px; letter-spacing: 0.02em; }
  .navbar .glass-toggle { margin-left: -8px; }
  .navbar .lang-switch { margin-left: -4px; }
}
@media (min-width: 601px) and (max-width: 700px) {
  .navbar.crowded .nav-link { padding-left: 4px; padding-right: 4px; letter-spacing: 0; font-size: 0.64rem; }
  .navbar.crowded .logo-text.logo-hand { height: 2.1rem; }
}
@media (max-width: 600px) {
  nav.navbar.menu-open.scrolled { border: 0; border-radius: 0; box-shadow: none; }
  .navbar .nav-container { gap: 16px; padding: 0 16px; }
  .navbar .lang-switch { margin-left: 0; }
  /* al abrir el menú las opciones suben una tras otra, con un pequeño rebote */
  .navbar .nav-links.open .nav-link {
    animation: nav-enter 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
    animation-delay: calc(var(--i) * 90ms + 60ms);
  }
}
@keyframes nav-enter {
  from { opacity: 0; translate: 0 32px; scale: 0.85; }
}
@media (prefers-reduced-motion: reduce) {
  .navbar .nav-links.open .nav-link { animation: none; }
}
</style>
