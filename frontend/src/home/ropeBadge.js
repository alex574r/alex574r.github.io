// Dibuja la cinta y mueve la credencial con la física de ropePhysics.js
import { advance, cardPose, createRope, dragCard, grabCard, releaseCard } from './ropePhysics.js'

const CARD_W = 240
const CARD_H = 320
const PAD_X = 400 // el canvas sobresale del hero para que la cinta no se corte
const PAD_Y = 200
const SEGMENTS = 8
const STRAP_TEXT = 'AH • DEVELOPER • '

export function startRope(hero, canvas, card) {
  const ctx = canvas.getContext('2d')
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let rope
  let width

  function build(angle) {
    const at = parseFloat(getComputedStyle(hero).getPropertyValue('--rope-x')) || 0.5
    // la cinta se acorta para que la credencial quepa sobre lo que tiene debajo:
    // en dos columnas, las habilidades; apilado (centrada), el nombre
    const below = hero.querySelector(at === 0.5 ? '.hero-about' : '.skills-section')
    const free = below ? below.getBoundingClientRect().top - hero.getBoundingClientRect().top : hero.offsetHeight - 220
    const segLength = Math.max(12, Math.min(35, (free - CARD_H - 20) / SEGMENTS))
    width = hero.offsetWidth
    rope = createRope({ x: width * at, segments: SEGMENTS, segLength, cardLength: CARD_H * 0.75, angle })
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1
    const w = hero.offsetWidth + PAD_X * 2
    const h = hero.offsetHeight + PAD_Y * 2
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    ctx.setTransform(dpr, 0, 0, dpr, PAD_X * dpr, PAD_Y * dpr)
    // en el móvil la barra del navegador cambia el alto: solo se rehace si cambia el ancho
    if (hero.offsetWidth !== width) build(0)
    draw()
    pose()
  }

  // Curva Catmull-Rom por las partículas, para que la cinta no se vea a tramos
  function strapPath() {
    const points = rope.points.slice(0, SEGMENTS + 1)
    const path = [{ x: points[0].x, y: -60 }]
    for (let i = 0; i < SEGMENTS; i++) {
      const p0 = points[i - 1] ?? points[i]
      const p1 = points[i]
      const p2 = points[i + 1]
      const p3 = points[i + 2] ?? p2
      for (let s = 0; s < 8; s++) {
        const t = s / 8
        const at = (k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
          (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)
        path.push({ x: at('x'), y: at('y') })
      }
    }
    path.push(points[SEGMENTS])
    return path
  }

  function draw() {
    ctx.clearRect(-PAD_X, -PAD_Y, canvas.width, canvas.height)
    const path = strapPath()

    ctx.beginPath()
    for (const p of path) ctx.lineTo(p.x, p.y)
    ctx.lineJoin = 'round'
    for (const [lineWidth, color] of [[24, '#4a4a4a'], [22, '#212121']]) {
      ctx.lineWidth = lineWidth
      ctx.strokeStyle = color
      ctx.stroke()
    }

    ctx.font = '600 9px "IBM Plex Mono", monospace'
    ctx.fillStyle = 'rgba(207, 207, 207, 0.65)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    let next = 0
    let letter = 0
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1]
      const dx = path[i].x - a.x
      const dy = path[i].y - a.y
      const length = Math.hypot(dx, dy)
      for (; next < length; next += 7) {
        ctx.save()
        ctx.translate(a.x + (dx * next) / length, a.y + (dy * next) / length)
        ctx.rotate(Math.atan2(dy, dx))
        ctx.fillText(STRAP_TEXT[letter++ % STRAP_TEXT.length], 0, 0)
        ctx.restore()
      }
      next -= length
    }
  }

  function pose() {
    const { x, y, roll, yaw, pitch } = cardPose(rope)
    const turn = calm ? 0 : yaw
    const tilt = calm ? 0 : pitch
    card.style.transform = `translate(${x - CARD_W / 2}px, ${y}px) perspective(900px) ` +
      `rotateZ(${roll}deg) rotateY(${turn}deg) rotateX(${tilt}deg)`
    card.style.setProperty('--glare', `${75 - turn * 1.2 - roll * 0.8}%`)
  }

  build(calm ? 0 : 0.7) // entra cayendo desde un lado
  resize()
  window.addEventListener('resize', resize)

  // ── Arrastre (ratón y táctil) ──
  const local = (e) => {
    const box = hero.getBoundingClientRect()
    return [e.clientX - box.left, e.clientY - box.top]
  }
  card.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    card.setPointerCapture(e.pointerId)
    grabCard(rope, ...local(e))
  })
  card.addEventListener('pointermove', (e) => dragCard(rope, ...local(e)))
  card.addEventListener('lostpointercapture', () => releaseCard(rope))

  // ── Animación: parada mientras la portada no se ve ──
  let frame = 0
  let last = 0
  function loop(now) {
    advance(rope, Math.max(0, now - last) / 1000)
    last = now
    draw()
    pose()
    frame = requestAnimationFrame(loop)
  }
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (!entry.isIntersecting) return
    last = performance.now()
    frame = requestAnimationFrame(loop)
  }, { rootMargin: '0px 0px -20% 0px' }).observe(hero)
}
