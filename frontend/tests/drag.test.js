import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clampDrag, keepInside, startDrag } from '../src/monitor/drag.js'

test('al arrastrar una ventana, sus botones no salen de la pantalla', () => {
  const box = { left: 100, top: 50, width: 800, barHeight: 40 }
  const area = { width: 1000, height: 700 }
  // a la derecha y abajo: hasta el borde, con la barra entera a la vista
  assert.deepEqual(clampDrag({ x: 9999, y: 9999 }, box, area), { x: 100, y: 610 })
  // a la izquierda puede asomarse media ventana (los botones van a la derecha)
  assert.deepEqual(clampDrag({ x: -9999, y: -9999 }, box, area), { x: -500, y: -50 })
  assert.deepEqual(clampDrag({ x: 10, y: 10 }, box, area), { x: 10, y: 10 })
})

test('un icono arrastrado se queda dentro del escritorio', () => {
  const box = { left: 100, top: 50, width: 80, height: 90 }
  const area = { width: 1000, height: 700 }
  assert.deepEqual(keepInside({ x: 9999, y: 9999 }, box, area), { x: 820, y: 560 })
  assert.deepEqual(keepInside({ x: -9999, y: -9999 }, box, area), { x: -100, y: -50 })
  assert.deepEqual(keepInside({ x: 10, y: -10 }, box, area), { x: 10, y: -10 })
})

test('arrastrar avisa cuánto se movió en px de la pantalla del monitor; un clic con pulso no cuenta', () => {
  // la pantalla se ve a la mitad: 100 px propios ocupan 50 en la página
  const element = Object.assign(new EventTarget(), {
    offsetWidth: 100, getBoundingClientRect: () => ({ width: 50 }), setPointerCapture() {},
  })
  const move = (clientX, clientY) => element.dispatchEvent(Object.assign(new Event('pointermove'), { clientX, clientY }))
  const moves = []
  const moved = startDrag(element, { clientX: 0, clientY: 0, pointerId: 1 }, (delta) => moves.push(delta))
  move(2, 1)
  assert.equal(moved(), false)
  move(30, 10)
  assert.deepEqual(moves, [{ x: 60, y: 20 }])
  assert.equal(moved(), true)
  element.dispatchEvent(new Event('pointerup'))
  move(90, 90)
  assert.equal(moves.length, 1) // ya se soltó
})
