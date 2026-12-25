// Las ventanas abiertas del monitor. Caben 3: al abrir otra se cierra la que lleva más tiempo sin usarse.
// La lista queda en orden de apertura (el de la barra de tareas) y no se reordena, porque mover un <video>
// por el DOM lo detiene; quién va encima lo dice `used`.
const MAX_WINDOWS = 3
let clock = 0

export function raiseWindow(windows, id) {
  const target = windows.find((item) => item.id === id)
  if (!target) return
  target.used = ++clock
  target.minimized = false
}

export function closeWindow(windows, id) {
  const index = windows.findIndex((item) => item.id === id)
  if (index >= 0) windows.splice(index, 1)
}

export function openWindow(windows, id) {
  if (!windows.some((item) => item.id === id)) {
    if (windows.length >= MAX_WINDOWS) closeWindow(windows, [...windows].sort((a, b) => a.used - b.used)[0].id)
    // el primer sitio libre de la cascada
    const slot = [0, 1, 2].find((free) => !windows.some((item) => item.slot === free))
    windows.push({ id, slot, used: 0, minimized: false })
  }
  raiseWindow(windows, id)
}

export const activeWindow = (windows) => windows.filter((item) => !item.minimized).sort((a, b) => b.used - a.used)[0]

// 1 la del fondo, 3 la de delante
export const zOf = (windows, target) => windows.filter((item) => item.used <= target.used).length
