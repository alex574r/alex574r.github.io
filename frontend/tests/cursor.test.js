import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { elastic, followerKind, followerSpot } from '../src/shared/cursor/follower.js'

// Elemento de mentira: "está dentro de" lo que se le pase
const over = (...inside) => ({ closest: (selector) => (selector.split(', ').some((part) => inside.includes(part)) ? {} : null) })

test('el globo dice "ver" sobre proyectos y obras, "clic" sobre enlaces y nada en el resto', () => {
  assert.equal(followerKind(over('.project-card', 'button')), 'view')
  assert.equal(followerKind(over('.gallery-item')), 'view')
  assert.equal(followerKind(over('a')), 'click')
  assert.equal(followerKind(over()), null)
})

test('el rebote elástico empieza en 0, se pasa y acaba en 1', () => {
  assert.equal(elastic(0), 0)
  assert.equal(elastic(1), 1)
  assert.ok(Math.max(...Array.from({ length: 50 }, (_, i) => elastic(i / 49))) > 1.1)
})

test('los punteros caben en 32×32 (más grandes, el navegador los esconde en los bordes)', () => {
  for (const name of ['default', 'pointer', 'text']) {
    const svg = readFileSync(new URL(`../public/cursor/${name}.svg`, import.meta.url), 'utf-8')
    const [, width, height] = svg.match(/width="(\d+)" height="(\d+)"/)
    assert.ok(width <= 32 && height <= 32, `${name}: ${width}×${height}`)
  }
})

test('junto al borde de arriba el globo pasa debajo del puntero, para no cortarse', () => {
  assert.deepEqual(followerSpot(100, 300), [113, 257])
  assert.deepEqual(followerSpot(100, 20), [113, 44])
})
