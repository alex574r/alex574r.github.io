<script setup>
import { onMounted, ref } from 'vue'
import content, { t } from '../shared/i18n.js'
import NavBar from '../shared/NavBar.vue'
import PageFooter from '../shared/PageFooter.vue'
import Monitor from '../monitor/Monitor.vue'
import RichText from '../shared/RichText.vue'
import Y2kDecor from '../shared/y2k/Y2kDecor.vue'
import { visible } from '../shared/content.js'
import { startAnimations } from './animations.js'

const page = content.software
const carousel = visible(page.carousel)
const projects = visible(page.projects) // todos son un icono del monitor
const sections = projects.filter((project) => project.section)
const footerSocials = page.socials.filter((s) => s.icon !== 'email')

const root = ref(null)
onMounted(() => startAnimations(root.value))
</script>

<template>
  <div ref="root">
    <NavBar :links="page.nav" :socials="page.socials" home-href="/index.html" active-href="/pSoftware/Software.html" />

    <Monitor :projects="projects" />

    <section class="loop-images">
      <Y2kDecor scene="softwareHead" />
      <h1 class="hero-title">{{ page.title }}</h1>
      <p class="hero-sub">{{ page.subtitle }}</p>
      <div class="carousel-track" :style="{ '--time': '50s', '--total': carousel.length }">
        <div v-for="(image, i) in carousel" :key="image.src" class="carousel-item" :style="{ '--i': i + 1 }">
          <img :src="image.src" :alt="image.alt" />
        </div>
      </div>
      <span class="scroll-down">Scroll down <span class="arrow">&#8595;</span></span>
    </section>

    <section class="section2">
      <div class="image-motion">
        <picture><img :src="page.reveal_image" :alt="t('proyectos')" /></picture>
      </div>
    </section>

    <section class="section3">
      <Y2kDecor scene="softwareIntro" />
      <div class="container">
        <h2 class="title">{{ page.intro_title }}</h2>
        <p class="subtitle">{{ page.intro_subtitle }}</p>
        <div class="text-content">
          <p class="text"><RichText :text="page.intro_text" /></p>
        </div>
      </div>
    </section>

    <section v-for="(project, i) in sections" :id="`proyecto-${project.id}`" :key="project.id" class="project-section" :class="{ alt: i % 2 }">
      <Y2kDecor :scene="i % 2 ? 'projectB' : 'projectA'" />
      <div class="container">
        <div class="project-header" :class="{ reverse: i % 2 }">
          <div class="project-icon-box" :class="project.badge_variant && `${project.badge_variant}-icon`">
            <span class="project-icon-text" :class="project.badge_variant && `${project.badge_variant}-text`">{{ project.badge_text }}</span>
            <img v-if="project.badge_image" class="trafico-road" :src="project.badge_image" alt="" />
          </div>
          <h2 class="project-name">{{ project.name }}</h2>
        </div>
        <div class="project-body" :class="{ reverse: i % 2 }">
          <!-- en las filas pares el video va primero, como en el original -->
          <div class="project-text" :style="{ order: i % 2 ? 2 : 1 }">
            <p v-for="(paragraph, p) in project.paragraphs" :key="p"><RichText :text="paragraph" /></p>
          </div>
          <div v-if="project.media" class="project-media" :style="{ order: i % 2 ? 1 : 2 }">
            <video v-if="project.media_type === 'video'" autoplay loop muted playsinline :src="project.media"></video>
            <img v-else :src="project.media" :alt="project.name" />
          </div>
        </div>
        <div class="project-footer">
          <div class="project-links">
            <span class="links-label">Links</span>
            <a v-for="link in project.links" :key="link.href" :href="link.href" class="project-link" target="_blank">{{ link.label }}</a>
          </div>
          <p class="project-caption"><RichText :text="project.caption" /></p>
        </div>
      </div>
    </section>

    <PageFooter :nav="page.nav" :socials="footerSocials" :copy="page.footer_copy" />
  </div>
</template>
