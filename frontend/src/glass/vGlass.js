// v-glass: construye un filtro SVG a la medida del elemento y lo deja en --glass-filter.
import { buildMaps, GLASS } from './displacement.js'

const SVG = 'http://www.w3.org/2000/svg'
let root = null
let counter = 0
const instances = new WeakMap()
const redraws = new Set()

/** Cambia los ajustes de todos los vidrios de la página. */
export function setGlass(settings) {
  Object.assign(GLASS, settings)
  const css = document.documentElement.style
  css.setProperty('--glass-blur', `${GLASS.blur}px`)
  css.setProperty('--glass-saturation', GLASS.saturation)
  redraws.forEach((redraw) => redraw())
}

function node(tag, attrs) {
  const el = document.createElementNS(SVG, tag)
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value)
  return el
}

function toURL(data, width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').putImageData(new ImageData(data, width, height), 0, 0)
  return canvas.toDataURL()
}

function draw(el, filter, own) {
  const width = el.offsetWidth
  const height = el.offsetHeight
  if (!width || !height) return el.style.removeProperty('--glass-filter')

  const corner = getComputedStyle(el).borderTopLeftRadius
  const radius = corner.endsWith('%') ? (parseFloat(corner) / 100) * Math.min(width, height) : parseFloat(corner)
  const settings = { ...GLASS, ...own?.(GLASS) } // `own`: lo que este vidrio fija por su cuenta
  const { displacement, highlight, scale } = buildMaps(width, height, radius, settings)

  const box = { x: 0, y: 0, width, height }
  for (const [name, value] of Object.entries(box)) filter.setAttribute(name, value)
  const image = (data, result) =>
    node('feImage', { ...box, href: toURL(data, width, height), preserveAspectRatio: 'none', result })
  const bend = (result, factor) =>
    node('feDisplacementMap', { in: 'soft', in2: 'map', scale: scale * factor, xChannelSelector: 'R', yChannelSelector: 'G', result })
  // aberración cromática: cada color se desvía un poco distinto y luego se suman
  const only = (input, channel) => {
    const values = Array(20).fill(0)
    values[channel * 6] = values[18] = 1
    return node('feColorMatrix', { in: input, type: 'matrix', values: values.join(' '), result: `${input}-only` })
  }
  const add = (a, b, result) => node('feComposite', { in: a, in2: b, operator: 'arithmetic', k2: 1, k3: 1, result })
  const refraction = settings.chromatic
    ? [bend('r', 1.14), bend('g', 1), bend('b', 0.86), only('r', 0), only('g', 1), only('b', 2),
        add('r-only', 'g-only', 'rg'), add('rg', 'b-only', 'bent')]
    : [bend('bent', 1)]
  filter.id = `glass-${++counter}` // nombre nuevo: así Chromium vuelve a pintar el vidrio
  filter.replaceChildren(
    node('feColorMatrix', { in: 'SourceGraphic', type: 'saturate', values: settings.saturation, result: 'vivid' }),
    node('feGaussianBlur', { in: 'vivid', stdDeviation: settings.blur, result: 'soft' }),
    image(displacement, 'map'),
    ...refraction,
    image(highlight, 'shine'),
    node('feComposite', { in: 'shine', in2: 'bent', operator: 'over' }),
  )
  el.style.setProperty('--glass-filter', `url(#${filter.id})`)
}

export const vGlass = {
  mounted(el, { value: own }) {
    // Solo Chromium aplica filtros SVG en backdrop-filter; los demás se quedan con el desenfoque del CSS
    if (!window.chrome) return
    if (!root) {
      root = node('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' })
      document.body.append(root)
    }
    const filter = node('filter', {
      filterUnits: 'userSpaceOnUse',
      primitiveUnits: 'userSpaceOnUse',
      'color-interpolation-filters': 'sRGB', // en linearRGB los mapas se deforman
    })
    root.append(filter)

    let timer
    let drawn = false
    const redraw = () => draw(el, filter, own)
    redraws.add(redraw)
    const observer = new ResizeObserver(() => {
      clearTimeout(timer)
      // el navbar cambia de tamaño con una transición: se redibuja al terminar
      timer = setTimeout(redraw, drawn ? 120 : 0)
      drawn = true
    })
    observer.observe(el, { box: 'border-box' })
    instances.set(el, () => {
      clearTimeout(timer)
      observer.disconnect()
      redraws.delete(redraw)
      filter.remove()
    })
  },
  unmounted(el) {
    instances.get(el)?.()
  },
}
