import { test } from 'node:test'
import assert from 'node:assert/strict'
import { jitter, layoutName } from '../src/shared/lettering.js'

test('cada letra del español tiene su trazo, con acentos', () => {
  const { letters } = layoutName(['abcdefghijklmnñopqrstuvwxyz', 'áéíóúü'])
  assert.equal(letters.length, 27 + 6)
  assert.deepEqual(letters.filter((l) => !l.d).map((l) => l.char), [])
  const plain = layoutName(['a']).letters[0].d
  assert.ok(layoutName(['á']).letters[0].d.length > plain.length, 'la tilde no se dibuja')
})

test('lo que no es letra no desaparece', () => {
  const { letters } = layoutName(['R2'])
  assert.deepEqual(letters.map((l) => [l.char, l.d === null]), [['R', false], ['2', true]])
})

test('las letras no se montan y el ancho las abarca', () => {
  const { letters, width, height } = layoutName(['AL', 'HER'])
  for (const [a, b] of [[letters[0], letters[1]], [letters[2], letters[3]]]) assert.ok(b.x >= a.x + a.w)
  assert.ok(width >= letters[4].x + letters[4].w)
  assert.ok(letters[2].y > letters[0].y + 10 && height >= letters[2].y + 10)
})

test('el temblor es pequeño, repetible y cambia de cuadro a cuadro', () => {
  assert.deepEqual(jitter(3, 2), jitter(3, 2))
  assert.notDeepEqual(jitter(3, 2), jitter(3, 3))
  for (let letter = 0; letter < 20; letter++) {
    const { dx, dy, rotate } = jitter(letter, letter % 6)
    assert.ok(Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(rotate) <= 5)
  }
})
