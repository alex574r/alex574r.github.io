import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deform, nearest, sectionInView, spring } from '../src/glass/lens.js'

const run = (ratio) => {
  const s = spring(0, 400, ratio)
  s.target = 100
  let top = 0
  for (let i = 0; i < 180; i++) top = Math.max(top, s.step(1 / 60))
  return { s, top }
}

test('el muelle llega al destino, y solo rebota si está poco amortiguado', () => {
  const soft = run(0.5)
  assert.ok(soft.top > 105, `sin rebote: ${soft.top}`)
  assert.ok(soft.s.settled && soft.s.value === 100)
  assert.ok(run(1).top <= 100.5)
})

test('un cuadro muy largo no dispara el muelle', () => {
  const s = spring(0, 1000, 1)
  s.target = 100
  const value = s.step(3)
  assert.ok(value > 0 && value <= 101, `${value}`)
})

test('la lente se estira con la velocidad, igual en los dos sentidos y con tope', () => {
  assert.deepEqual(deform(0), { x: 1, y: 1 })
  assert.deepEqual(deform(900), deform(-900))
  assert.ok(deform(900).x > 1 && deform(900).y < 1)
  assert.ok(deform(1e6).x <= 1.35 && deform(1e6).y >= 0.85)
})

test('la sección a la vista es la última que ya cruzó la línea', () => {
  assert.equal(sectionInView([500, 900], 300), -1)
  assert.equal(sectionInView([-400, 200, 900], 300), 1)
  assert.equal(sectionInView([-400, null, 200], 300), 2)
  assert.equal(sectionInView([-400, 200, 900], 300, true), 2) // al final de la página
  assert.equal(sectionInView([], 300, true), -1)
})

test('al soltar, la lente cae en la opción más cercana', () => {
  const boxes = [{ x: 0, w: 100 }, { x: 110, w: 60 }]
  assert.equal(nearest(boxes, 90), 0)
  assert.equal(nearest(boxes, 100), 1)
  assert.equal(nearest(boxes, 9999), 1)
})
