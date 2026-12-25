<script setup>
import { onMounted, ref } from 'vue'
import content, { t } from '../shared/i18n.js'
import NavBar from '../shared/NavBar.vue'
import PageFooter from '../shared/PageFooter.vue'
import RichText from '../shared/RichText.vue'
import SvgIcon from '../shared/SvgIcon.vue'
import PixelIcon from '../shared/y2k/PixelIcon.vue'
import Y2kDecor from '../shared/y2k/Y2kDecor.vue'
import { fillOrbit, visible } from '../shared/content.js'
import { observeReveal } from '../shared/reveal.js'
import { startCosmos } from './cosmos.js'
import { vGlass } from '../glass/vGlass.js'

const page = content.arte
const { hero } = page
const sections = visible(page.sections)
const arms = fillOrbit(visible(page.cosmos))

const titleIcons = { about: 'palette', gallery: 'folder', links: 'globe' }
const root = ref(null)
onMounted(() => {
  startCosmos(root.value)
  observeReveal(root.value, 0.1)
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
})
</script>

<template>
  <div ref="root">
    <NavBar :links="page.nav" :socials="page.socials" home-href="/index.html" active-href="/pArte/Arte.html" active-class="nav-link-active" :toggle-label="t('Menú')" />

    <section class="hero">
      <Y2kDecor scene="arteHero" />
      <div class="cosmos-container">
        <div v-for="(arm, a) in arms" :key="a" class="cosmos">
          <div v-for="(image, i) in arm" :key="i" class="cosmos-item"><img :src="image.src" :alt="image.alt" /></div>
        </div>
      </div>
      <div class="hero-text">
        <span class="hero-tag animate-in">{{ hero.tag }}</span>
        <h1 class="hero-title animate-in delay-1">
          {{ hero.title }}<br /><span class="hero-sub">{{ hero.subtitle }}</span>
        </h1>
        <p class="hero-desc animate-in delay-2"><RichText :text="hero.description" /></p>
        <a v-glass :href="hero.button_href" class="btn btn-primary animate-in delay-3">{{ hero.button_label }}</a>
      </div>
      <div class="scroll-hint animate-in delay-4">
        <span>Scroll</span>
        <div class="scroll-line"></div>
      </div>
    </section>

    <section v-for="(section, n) in sections" :id="section.id" :key="section.id" class="section" :class="{ 'section-alt': n % 2 }">
      <Y2kDecor :scene="section.type" />
      <div class="container">
        <div v-if="section.type === 'about'" class="about-grid">
          <div class="about-simple reveal">
            <span class="section-tag">{{ section.tag }}</span>
            <h2 class="section-title"><PixelIcon :name="titleIcons[section.type]" class="title-icon" />{{ section.title }}</h2>
            <p v-for="(paragraph, p) in section.paragraphs" :key="p"><RichText :text="paragraph" /></p>
          </div>
          <div v-if="section.image" class="about-img reveal">
            <img :src="section.image" alt="Pixel Art" />
          </div>
        </div>

        <template v-else>
          <span class="section-tag reveal">{{ section.tag }}</span>
          <h2 class="section-title reveal"><PixelIcon :name="titleIcons[section.type]" class="title-icon" />{{ section.title }}</h2>

          <div v-if="section.type === 'gallery'" class="gallery-masonry">
            <div v-for="item in visible(section.items)" :key="item.image" class="gallery-item reveal" :class="item.size !== 'normal' && `gallery-item-${item.size}`">
              <img :src="item.image" :alt="item.alt" />
              <div class="gallery-info">
                <span class="gallery-cat">{{ item.category }}</span>
                <h3>{{ item.title }}</h3>
              </div>
            </div>
          </div>

          <div v-else class="links-grid">
            <a v-for="item in visible(section.items)" :key="item.href" :href="item.href" class="link-card reveal" target="_blank">
              <div class="link-icon"><SvgIcon :name="item.icon" /></div>
              <div class="link-body">
                <h3>{{ item.title }}</h3>
                <p>{{ item.text }}</p>
                <span class="link-url">{{ item.url_label }}</span>
              </div>
            </a>
          </div>
        </template>
      </div>
    </section>

    <PageFooter :nav="page.nav" :socials="page.socials" :copy="page.footer_copy" />
  </div>
</template>
