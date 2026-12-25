<script setup>
import { onMounted, ref } from 'vue'
import content, { t } from '../shared/i18n.js'
import NavBar from '../shared/NavBar.vue'
import LogoName from '../shared/LogoName.vue'
import IntroHero from './IntroHero.vue'
import PixelIcon from '../shared/y2k/PixelIcon.vue'
import Y2kDecor from '../shared/y2k/Y2kDecor.vue'
import SvgIcon from '../shared/SvgIcon.vue'
import RichText from '../shared/RichText.vue'
import { navFromSections, visible } from '../shared/content.js'
import { observeReveal } from '../shared/reveal.js'
import { startRope } from './ropeBadge.js'
import { sendContact } from './contact.js'
import { vGlass } from '../glass/vGlass.js'

const { hero, sections, socials, footer } = content.home
const shown = visible(sections)
const skills = visible(hero.skills)
const titleIcons = { cards: 'computer', list: 'cd', projects: 'folder', contact: 'ie' }

const root = ref(null)
const heroEl = ref(null)
const canvas = ref(null)
const card = ref(null)
onMounted(() => {
  observeReveal(root.value, 0.12)
  startRope(heroEl.value, canvas.value, card.value)
  // El contenido se pinta con JS: hay que volver a buscar el ancla de la URL
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
})
const go = (href) => (location.href = href)
const external = (href) => (href.startsWith('mailto:') ? undefined : '_blank')

const status = ref('') // '' | 'sending' | 'sent' | 'off' | 'error'
async function send(event, key) {
  if (status.value === 'sending') return
  const form = event.target
  const data = Object.fromEntries(new FormData(form))
  status.value = 'sending'
  status.value = await sendContact(key, data)
  if (status.value === 'sent') form.reset()
}
</script>

<template>
  <div ref="root">
    <NavBar :links="navFromSections(sections)" :socials="socials" home-href="#inicio" dark-until="credencial" wrap />

    <IntroHero :intro="content.home.intro" next="#credencial" />

    <section ref="heroEl" class="hero" id="credencial">
      <Y2kDecor scene="badge" />
      <div class="hero-bg-text">{{ hero.bg_text }}</div>
      <canvas ref="canvas" id="ropeCanvas"></canvas>
      <div ref="card" class="badge-card" id="badgeCard">
        <div class="badge-face">
          <img class="badge-photo" :src="hero.badge_photo" :alt="hero.badge_name" />
          <div class="badge-info">
            <span class="badge-name">{{ hero.badge_name }}</span>
            <span class="badge-title">{{ hero.badge_title }}</span>
          </div>
        </div>
        <!-- reverso: se ve cuando gira -->
        <div class="badge-face badge-back" aria-hidden="true">
          <LogoName />
          <span class="badge-title">{{ hero.badge_title }}</span>
        </div>
        <div class="badge-clip"></div>
      </div>
      <div class="container">
        <div class="hero-about">
          <h2 class="hero-name"><LogoName /></h2>
          <p class="hero-about-text"><RichText :text="hero.about" /></p>
          <div class="hero-actions">
            <a v-glass :href="hero.cv_href" target="_blank" class="btn btn-primary">{{ hero.cv_label }}</a>
            <a v-glass :href="hero.secondary_href" class="btn btn-outline">{{ hero.secondary_label }}</a>
          </div>
        </div>
        <div class="skills-section">
          <div class="skills-marquee">
            <!-- dos pasadas para que el ciclo no se corte -->
            <template v-for="pass in 2" :key="pass">
              <span v-for="skill in skills" :key="skill.name" class="skill-tag">
                <svg v-if="skill.icon_path" viewBox="0 0 24 24" fill="currentColor"><path :d="skill.icon_path" /></svg>{{ skill.name }}
              </span>
            </template>
          </div>
        </div>
      </div>
    </section>

    <section v-for="(section, i) in shown" :id="section.id" :key="section.id" class="section" :class="{ 'section-alt': i % 2 }">
      <Y2kDecor :scene="section.type" />
      <div class="container">
        <h2 class="section-title reveal"><PixelIcon :name="titleIcons[section.type]" class="title-icon" />{{ section.title }}</h2>

        <div v-if="section.type === 'cards'" class="exp-grid">
          <div v-for="item in visible(section.items)" :key="item.title" class="exp-card y2k-window reveal">
            <div class="y2k-bar"><h3>{{ item.title }}</h3><i aria-hidden="true">_</i><i aria-hidden="true">□</i><i aria-hidden="true">×</i></div>
            <div class="exp-body">
              <div v-if="item.image" class="exp-icon" :class="{ 'exp-icon-myprogress': item.image_variant === 'myprogress' }">
                <img :src="item.image" :alt="item.title" />
              </div>
              <span class="exp-date">{{ item.date }}</span>
              <p><RichText :text="item.text" /></p>
            </div>
          </div>
        </div>

        <div v-else-if="section.type === 'list'" class="edu-list">
          <div v-for="item in visible(section.items)" :key="item.title" class="edu-card reveal">
            <div v-if="item.image" class="edu-icon"><img :src="item.image" :alt="item.title" /></div>
            <div class="edu-body">
              <h3>{{ item.title }}</h3>
              <span class="edu-year">{{ item.year }}</span>
              <p><RichText :text="item.text" /></p>
            </div>
          </div>
        </div>

        <div v-else-if="section.type === 'projects'" class="projects-grid">
          <button v-for="item in visible(section.items)" :key="item.title" v-glass class="project-card reveal" @click="go(item.href)">
            <div class="project-img" :style="item.image && { backgroundImage: `url('${encodeURI(item.image)}')` }"></div>
            <div class="project-overlay">
              <div class="project-info">
                <h3>{{ item.title }}</h3>
                <span>{{ item.cta }}</span>
              </div>
            </div>
          </button>
        </div>

        <div v-else-if="section.type === 'contact'" class="contact-grid">
          <div class="contact-info reveal">
            <p><RichText :text="section.intro" /></p>
            <div class="contact-links">
              <a v-for="link in section.links" :key="link.href" :href="link.href" class="contact-pill" :target="external(link.href)">
                <SvgIcon :name="link.icon" size="18" />
                {{ link.label }}
              </a>
            </div>
          </div>
          <form class="contact-form reveal" @submit.prevent="send($event, section.form_key)">
            <div class="form-row">
              <div class="form-group">
                <label for="nombre">{{ t('Primer nombre *') }}</label>
                <input id="nombre" name="nombre" type="text" required autocomplete="given-name" :placeholder="t('Nombre')" />
              </div>
              <div class="form-group">
                <label for="apellido">{{ t('Apellido *') }}</label>
                <input id="apellido" name="apellido" type="text" required autocomplete="family-name" :placeholder="t('Apellido')" />
              </div>
            </div>
            <div class="form-group">
              <label for="email">{{ t('Correo Electrónico *') }}</label>
              <input id="email" name="email" type="email" required autocomplete="email" :placeholder="t('correo@ejemplo.com')" />
            </div>
            <div class="form-group">
              <label for="company">{{ t('Compañía (Opcional)') }}</label>
              <input id="company" name="company" type="text" autocomplete="organization" :placeholder="t('Tu empresa')" />
            </div>
            <div class="form-group">
              <label for="mensaje">{{ t('Mensaje') }}</label>
              <textarea id="mensaje" name="message" rows="5" :placeholder="t('Escribe tu mensaje aquí...')"></textarea>
            </div>
            <!-- trampa para robots: nadie la ve -->
            <input type="checkbox" name="trampa" class="form-trap" tabindex="-1" autocomplete="off" aria-hidden="true" />
            <button type="submit" class="btn btn-primary btn-full" :disabled="status === 'sending'">
              {{ status === 'sending' ? t('Enviando…') : t('Enviar') }}
            </button>
            <p class="form-status" :class="status" role="status">
              <template v-if="status === 'sent'">{{ t('¡Mensaje enviado! Te responderé pronto.') }}</template>
              <template v-else-if="status === 'error'">{{ t('No se pudo enviar. Inténtalo de nuevo o escríbeme por correo.') }}</template>
              <template v-else-if="status === 'off'">{{ t('El formulario todavía no está activo. Escríbeme por correo.') }}</template>
            </p>
          </form>
        </div>
      </div>
    </section>

    <footer class="footer">
      <Y2kDecor scene="footer" />
      <div class="container">
        <div class="footer-inner">
          <div class="footer-col">
            <h3 class="footer-heading">{{ t('Identificación') }}</h3>
            <p class="footer-text">{{ footer.name }}</p>
            <p class="footer-text-muted">{{ footer.role }}</p>
            <p class="footer-text-muted">{{ footer.location }}</p>
          </div>
          <div class="footer-col">
            <h3 class="footer-heading">{{ t('Canales') }}</h3>
            <div class="footer-links">
              <a v-for="link in footer.links" :key="link.href" :href="link.href" :target="external(link.href)" class="footer-link">{{ link.label }}</a>
            </div>
          </div>
          <div class="footer-col">
            <h3 class="footer-heading">{{ t('Colofón') }}</h3>
            <p v-for="line in footer.colophon" :key="line" class="footer-text-muted">{{ line }}</p>
            <p class="footer-year">{{ footer.year }}</p>
          </div>
        </div>
        <p class="footer-copy">{{ footer.copyright }}</p>
      </div>
    </footer>
  </div>
</template>
