// Animaciones de scroll de la página de Software (mismos parámetros que el original)
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from '@studio-freight/lenis'

const onScroll = (trigger, start) => ({ trigger, start, toggleActions: 'play none none reverse' })
const rise = (target, y, vars) => {
  if (target) gsap.fromTo(target, { opacity: 0, y }, { opacity: 1, y: 0, ease: 'power3.out', ...vars })
}

export function startAnimations(root) {
  gsap.registerPlugin(ScrollTrigger)

  const lenis = new Lenis()
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)

  gsap.set('.image-motion', { transform: 'rotatex(90deg)' })
  gsap.to('.image-motion', {
    transform: 'rotatex(0deg)',
    scrollTrigger: { trigger: '.section2', start: 'top bottom', end: 'bottom top', scrub: true },
  })

  rise('.title', 50, { duration: 1, scrollTrigger: onScroll('.section3', 'top 80%') })
  rise('.subtitle', 30, { duration: 0.8, delay: 0.3, scrollTrigger: onScroll('.section3', 'top 80%') })
  rise('.text', 30, { duration: 0.8, stagger: 0.2, scrollTrigger: onScroll('.text-content', 'top 80%') })

  root.querySelectorAll('.project-section').forEach((section) => {
    rise(section.querySelector('.project-header'), 40, { duration: 0.8, scrollTrigger: onScroll(section, 'top 80%') })
    rise(section.querySelector('.project-text'), 40, { duration: 0.8, delay: 0.2, scrollTrigger: onScroll(section, 'top 75%') })

    const media = section.querySelector('.project-media')
    if (media) {
      gsap.fromTo(media, { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 1, delay: 0.3, ease: 'power3.out', scrollTrigger: onScroll(media, 'top 85%') })
    }
    const footer = section.querySelector('.project-footer')
    rise(footer, 30, { duration: 0.8, delay: 0.1, scrollTrigger: onScroll(footer, 'top 90%') })
  })
}
