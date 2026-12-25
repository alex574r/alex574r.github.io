import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildMaps } from '../src/glass/displacement.js'
import { mergeGlass } from '../src/glass/settings.js'

const pixel = (data, width, x, y) => data.slice((y * width + x) * 4, (y * width + x) * 4 + 4)
const near = (value, expected) => assert.ok(Math.abs(value - expected) <= 1, `${value} ≠ ${expected}`)

test('el centro no se deforma ni brilla', () => {
  const { displacement, highlight } = buildMaps(200, 100, 16)
  const [r, g] = pixel(displacement, 200, 100, 50)
  near(r, 128)
  near(g, 128)
  assert.equal(pixel(highlight, 200, 100, 50)[3], 0)
})

test('cada borde trae la imagen desde dentro', () => {
  const { displacement } = buildMaps(200, 100, 16)
  const at = (x, y) => pixel(displacement, 200, x, y)
  assert.ok(at(0, 50)[0] > 200, 'izquierda: muestrea hacia la derecha')
  assert.ok(at(199, 50)[0] < 55, 'derecha: muestrea hacia la izquierda')
  assert.ok(at(100, 0)[1] > 200, 'arriba: muestrea hacia abajo')
  assert.ok(at(100, 99)[1] < 55, 'abajo: muestrea hacia arriba')
})

test('en un botón bajo el bisel no pasa de la mitad de la altura', () => {
  const { displacement, scale } = buildMaps(200, 40, 20)
  near(pixel(displacement, 200, 100, 20)[1], 128)
  assert.ok(scale < 66, 'el desplazamiento se reduce con el bisel')
})

test('el brillo vive en el borde, sobre la diagonal de la luz', () => {
  const { highlight } = buildMaps(100, 100, 50)
  const alpha = (x, y) => pixel(highlight, 100, x, y)[3]
  assert.ok(alpha(14, 15) > alpha(85, 15) + 50, 'brilla arriba a la izquierda y no arriba a la derecha')
  assert.ok(alpha(85, 84) > 50, 'y en la esquina opuesta')
})

test('un elemento sin tamaño no rompe nada', () => {
  assert.equal(buildMaps(0, 0, 0).displacement.length, 0)
})

test('sin refracción el mapa queda neutro', () => {
  const { displacement, scale } = buildMaps(100, 40, 20, { amount: 0 })
  assert.equal(scale, 0)
  near(pixel(displacement, 100, 0, 20)[0], 128)
})

test('con efecto de profundidad el borde también tira hacia el centro', () => {
  // borde de arriba, a la izquierda del centro
  const red = (depth) => pixel(buildMaps(200, 100, 16, { depth }).displacement, 200, 40, 0)[0]
  near(red(false), 128)
  assert.ok(red(true) > 150, `${red(true)}`)
})

test('los ajustes del visitante se recortan y lo raro se ignora', () => {
  const base = { blur: 3, saturation: 2, bevel: 29, amount: 33, chromatic: false, depth: false }
  assert.deepEqual(mergeGlass(base, null), base)
  assert.deepEqual(mergeGlass(base, 'x'), base)
  assert.deepEqual(mergeGlass(base, { blur: 999, amount: -5, saturation: 'x', chromatic: true, depth: 'sí', otra: 1 }),
    { ...base, blur: 20, amount: 0, chromatic: true })
})
