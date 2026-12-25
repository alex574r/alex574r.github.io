import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activeWindow, closeWindow, openWindow, raiseWindow, zOf } from '../src/monitor/windows.js'

const ids = (windows) => windows.map((window) => window.id)
const opened = (...names) => {
  const windows = []
  for (const name of names) openWindow(windows, name)
  return windows
}

test('caben 3 ventanas: la cuarta cierra la que lleva más tiempo sin usarse', () => {
  const windows = opened('a', 'b', 'c')
  raiseWindow(windows, 'a') // b queda como la más olvidada
  openWindow(windows, 'd')
  assert.deepEqual(ids(windows), ['a', 'c', 'd'])
})

test('abrir una que ya está abierta la trae al frente sin repetirla', () => {
  const windows = opened('a', 'b')
  windows[0].minimized = true
  openWindow(windows, 'a')
  assert.deepEqual(ids(windows), ['a', 'b'])
  assert.equal(activeWindow(windows).id, 'a')
  assert.equal(windows[0].minimized, false)
})

test('la activa es la última usada que no esté minimizada, y se pinta encima', () => {
  const windows = opened('a', 'b', 'c')
  raiseWindow(windows, 'a')
  assert.deepEqual(windows.map((window) => zOf(windows, window)), [3, 1, 2])
  windows[0].minimized = true
  assert.equal(activeWindow(windows).id, 'c')
  for (const window of windows) window.minimized = true
  assert.equal(activeWindow(windows), undefined)
})

test('cada ventana ocupa su sitio de la cascada, y el que se libera se reutiliza', () => {
  const windows = opened('a', 'b', 'c')
  assert.deepEqual(windows.map((window) => window.slot), [0, 1, 2])
  closeWindow(windows, 'b')
  openWindow(windows, 'd')
  assert.deepEqual(windows.map((window) => [window.id, window.slot]), [['a', 0], ['c', 2], ['d', 1]])
})
