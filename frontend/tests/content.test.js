import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { visible, navFromSections, boldSegments, fillOrbit } from '../src/shared/content.js'

test('visible quita lo oculto y tolera listas vacías', () => {
  assert.equal(visible([{ visible: false }, { visible: true }]).length, 1)
  assert.deepEqual(visible([]), [])
})

test('el menú sale solo de las secciones visibles, en su orden', () => {
  assert.deepEqual(navFromSections([]), [])
  assert.deepEqual(
    navFromSections([
      { id: 'b', nav_label: 'B', visible: true },
      { id: 'x', nav_label: 'X', visible: false },
      { id: 'a', nav_label: 'A', visible: true },
    ]),
    [{ label: 'B', href: '#b' }, { label: 'A', href: '#a' }],
  )
})

test('boldSegments separa las negritas', () => {
  assert.deepEqual(boldSegments('a **b** c'), [
    { text: 'a ', bold: false },
    { text: 'b', bold: true },
    { text: ' c', bold: false },
  ])
})

test('boldSegments deja el HTML como texto', () => {
  assert.deepEqual(boldSegments('<img onerror=x>'), [{ text: '<img onerror=x>', bold: false }])
})

test('boldSegments no rompe con asteriscos sueltos', () => {
  assert.deepEqual(boldSegments('2 ** 3'), [{ text: '2 ** 3', bold: false }])
})

test('fillOrbit reparte en 5 brazos de 10, repitiendo en ciclo', () => {
  const images = Array.from({ length: 21 }, (_, i) => ({ src: `/${i}.png` }))
  const arms = fillOrbit(images)
  assert.equal(arms.length, 5)
  assert.ok(arms.every((arm) => arm.length === 10))
  assert.equal(arms[2][1].src, '/0.png') // posición 21 (empezando en 0)
})

test('fillOrbit sin imágenes no dibuja nada', () => {
  assert.deepEqual(fillOrbit([]), [])
})

test('cada icono del monitor existe en public/', () => {
  const { software } = JSON.parse(readFileSync(new URL('../../content/content.json', import.meta.url)))
  const icons = [...software.projects.map((p) => p.icon).filter(Boolean), '/monitor/icons/proyecto.svg']
  for (const icon of icons) assert.ok(existsSync(new URL(`../public${icon}`, import.meta.url)), `falta ${icon}`)
})
