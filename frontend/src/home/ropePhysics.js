// Cuerda Verlet con la credencial colgando como péndulo. Sin DOM: se prueba en Node.
export const STEP = 1 / 120 // paso fijo: se mueve igual a 60 que a 144 Hz

const GRAVITY = 1800 // px/s²
const DAMPING = 0.985 // velocidad que se conserva cada 1/60 s
const ITERATIONS = 20
const CARD_GIVE = 0.25 // inversa de la masa: cada punta de la credencial pesa 4 eslabones
const SPIN_SPRING = 18 // fuerza que la devuelve de frente
const SPIN_DAMPING = 0.975
const FLICK = 0.6 // grados/s de giro por cada px/s al soltar
const FRICTION = STEP * 60

const clamp = (value, max) => Math.max(-max, Math.min(max, value))

export function createRope({ x, segments, segLength, cardLength, angle = 0 }) {
  const point = (distance, give) => {
    const px = x + Math.sin(angle) * distance
    const py = Math.cos(angle) * distance
    return { x: px, y: py, px, py, give }
  }
  const points = Array.from({ length: segments + 1 }, (_, i) =>
    point(i * segLength, i === 0 ? 0 : i === segments ? CARD_GIVE : 1))
  points.push(point(segments * segLength + cardLength, CARD_GIVE))
  const links = points.slice(1).map((_, i) => (i < segments ? segLength : cardLength))
  return { points, links, top: points[segments], tail: points[segments + 1], yaw: 0, spin: 0, grab: null, time: 0 }
}

function step(rope) {
  const { points, links, top, grab } = rope
  const keep = DAMPING ** FRICTION
  for (const p of points) {
    if (!p.give) continue
    const vx = (p.x - p.px) * keep
    const vy = (p.y - p.py) * keep
    p.px = p.x
    p.py = p.y
    p.x += vx
    p.y += vy + GRAVITY * STEP * STEP
  }
  if (grab) {
    // se acerca al puntero en vez de saltar: así al soltar conserva el impulso
    top.x = top.px + clamp((grab.x - top.px) * 0.35, 40)
    top.y = top.py + clamp((grab.y - top.py) * 0.35, 40)
  }
  for (let n = 0; n < ITERATIONS; n++) {
    for (let i = 0; i < links.length; i++) {
      const a = points[i]
      const b = points[i + 1]
      const giveA = grab && a === top ? 0 : a.give
      const giveB = grab && b === top ? 0 : b.give
      const dx = b.x - a.x
      const dy = b.y - a.y
      const distance = Math.hypot(dx, dy)
      if (distance < 0.001 || !(giveA + giveB)) continue
      const k = (distance - links[i]) / distance / (giveA + giveB)
      a.x += dx * k * giveA
      a.y += dy * k * giveA
      b.x -= dx * k * giveB
      b.y -= dy * k * giveB
    }
  }
  // giro sobre su eje, con muelle hacia la cara delantera más cercana
  const rest = Math.round(rope.yaw / 360) * 360
  rope.spin = (rope.spin - (rope.yaw - rest) * SPIN_SPRING * STEP) * SPIN_DAMPING ** FRICTION
  rope.yaw += rope.spin * STEP
}

export function advance(rope, elapsed) {
  rope.time += Math.min(elapsed, 0.1)
  for (; rope.time >= STEP - 1e-9; rope.time -= STEP) step(rope)
}

export function grabCard(rope, x, y) {
  const { top } = rope
  rope.grab = { x: top.x, y: top.y, dx: x - top.x, dy: y - top.y }
}

export function dragCard(rope, x, y) {
  if (!rope.grab) return
  rope.grab.x = x - rope.grab.dx
  rope.grab.y = y - rope.grab.dy
}

export function releaseCard(rope) {
  if (!rope.grab) return
  rope.grab = null
  const vx = (rope.top.x - rope.top.px) / STEP
  if (Math.abs(vx) > 300) rope.spin += vx * FLICK
}

// Cómo se pinta la credencial: posición del enganche y los tres giros en grados
export function cardPose({ top, tail, yaw }) {
  const vx = (top.x - top.px + tail.x - tail.px) / 2 / STEP
  const vy = (top.y - top.py + tail.y - tail.py) / 2 / STEP
  return {
    x: top.x,
    y: top.y,
    roll: (Math.atan2(top.x - tail.x, tail.y - top.y) * 180) / Math.PI,
    yaw: yaw + clamp(vx * 0.04, 35),
    pitch: clamp(-vy * 0.025, 20),
  }
}
