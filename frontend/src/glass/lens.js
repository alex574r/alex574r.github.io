// Física de la lente del menú: se mueve con muelles y se estira con la velocidad, como la barra de Convx.

export function spring(value, stiffness, ratio, precision = 0.05) {
  const damping = 2 * ratio * Math.sqrt(stiffness)
  return {
    value,
    target: value,
    velocity: 0,
    settled: true,
    step(dt) {
      // pasos cortos y como mucho 1/20 s: tras una pausa de la pestaña no sale disparado
      for (let left = Math.min(dt, 0.05); left > 1e-9; left -= 1 / 240) {
        const h = Math.min(left, 1 / 240)
        this.velocity += (stiffness * (this.target - this.value) - damping * this.velocity) * h
        this.value += this.velocity * h
      }
      this.settled = Math.abs(this.target - this.value) < precision && Math.abs(this.velocity) < precision * 20
      if (this.settled) this.snap()
      return this.value
    },
    snap(to = this.target) {
      this.value = this.target = to
      this.velocity = 0
      this.settled = true
    },
  }
}

/** Cuánto se alarga (x) y se aplana (y) a `velocity` px/s. */
export function deform(velocity) {
  const stretch = Math.min(0.25, Math.abs(velocity) / 4000)
  return { x: 1 + stretch, y: 1 - stretch * 0.4 }
}

/** Índice de la última sección que ya cruzó la línea; -1 si ninguna. */
export function sectionInView(tops, line, atBottom = false) {
  let current = -1
  tops.forEach((top, i) => {
    if (top !== null && (atBottom || top <= line)) current = i
  })
  return current
}

export function nearest(boxes, x) {
  const gap = (box) => Math.abs(box.x + box.w / 2 - x)
  return boxes.reduce((best, box, i) => (gap(box) < gap(boxes[best]) ? i : best), 0)
}
