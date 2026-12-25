// Mapas del vidrio líquido: cuánto se desvía cada píxel y dónde brilla el borde.
// Fórmula adaptada de Kyant0/AndroidLiquidGlass (Apache-2.0):
// SDF de rectángulo redondeado + circleMap en el bisel.

export const GLASS = {
  blur: 3,        // desenfoque, px
  saturation: 2,
  bevel: 29,      // ancho del bisel curvo, px
  amount: 33,     // desplazamiento máximo en el borde, px
  angle: 45,      // dirección de la luz, grados
  shine: 0.7,     // opacidad máxima del brillo
  rim: 1.5,       // grosor del brillo, px
  chromatic: false, // separa un poco los colores en el borde
  depth: false,     // el borde tira además hacia el centro
}

const circleMap = (x) => 1 - Math.sqrt(1 - x * x)

/** Devuelve los dos mapas RGBA y la escala para feDisplacementMap. */
export function buildMaps(width, height, radius, { bevel = GLASS.bevel, amount = GLASS.amount, depth: deep = GLASS.depth } = {}) {
  const w = Math.max(0, Math.round(width))
  const h = Math.max(0, Math.round(height))
  const displacement = new Uint8ClampedArray(w * h * 4)
  const highlight = new Uint8ClampedArray(w * h * 4)

  const halfW = w / 2
  const halfH = h / 2
  const r = Math.max(0, Math.min(radius, halfW, halfH))
  const gradRadius = Math.min(r * 1.5, halfW, halfH)
  const depthLimit = Math.max(1, Math.min(bevel, halfW, halfH))
  const max = amount * Math.min(1, depthLimit / bevel)
  const lightX = Math.cos((GLASS.angle * Math.PI) / 180)
  const lightY = Math.sin((GLASS.angle * Math.PI) / 180)

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - halfW
      const py = y + 0.5 - halfH

      // distancia al borde (negativa dentro)
      const qx = Math.abs(px) - (halfW - r)
      const qy = Math.abs(py) - (halfH - r)
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
      const depth = Math.max(0, -sd)

      // hacia dónde queda el borde más cercano
      const cx = Math.abs(px) - (halfW - gradRadius)
      const cy = Math.abs(py) - (halfH - gradRadius)
      let gx, gy
      if (cx >= 0 || cy >= 0) {
        const length = Math.hypot(Math.max(cx, 0), Math.max(cy, 0)) || 1
        gx = (Math.sign(px) * Math.max(cx, 0)) / length
        gy = (Math.sign(py) * Math.max(cy, 0)) / length
      } else {
        gx = cy <= cx ? Math.sign(px) : 0
        gy = cy <= cx ? 0 : Math.sign(py)
      }

      const push = depth < depthLimit ? circleMap(1 - depth / depthLimit) * max : 0
      const i = (y * w + x) * 4
      let dx = gx
      let dy = gy
      if (deep) {
        const far = Math.hypot(px, py) || 1
        dx += px / far
        dy += py / far
        const length = Math.hypot(dx, dy) || 1
        dx /= length
        dy /= length
      }
      // negativo al gradiente: se muestrea desde dentro
      displacement[i] = 127.5 - (dx * push * 127.5) / (max || 1)
      displacement[i + 1] = 127.5 - (dy * push * 127.5) / (max || 1)
      displacement[i + 2] = 128
      displacement[i + 3] = 255

      const edge = Math.max(0, 1 - depth / GLASS.rim)
      highlight[i] = highlight[i + 1] = highlight[i + 2] = 255
      highlight[i + 3] = 255 * GLASS.shine * edge * (gx * lightX + gy * lightY) ** 2
    }
  }
  return { displacement, highlight, scale: max * 2 }
}
