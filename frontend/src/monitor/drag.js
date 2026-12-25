// Hasta dónde se puede arrastrar una ventana: la barra no sale por arriba ni por abajo,
// y sus botones (a la derecha) no salen nunca.
const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

export function clampDrag({ x, y }, { left, top, width, barHeight }, area) {
  return {
    x: clamp(x, -left - width / 2, area.width - left - width),
    y: clamp(y, -top, area.height - top - barHeight),
  }
}

// un icono no puede salir del escritorio ni meterse bajo la barra de tareas
export function keepInside({ x, y }, { left, top, width, height }, area) {
  return { x: clamp(x, -left, area.width - left - width), y: clamp(y, -top, area.height - top - height) }
}

// Sigue el puntero desde un pointerdown. `onMove` recibe cuánto se movió en px del propio elemento
// (en 3D la pantalla se ve escalada). Devuelve cómo saber si llegó a moverse: un clic con pulso no es arrastrar.
export function startDrag(element, event, onMove) {
  const scale = element.getBoundingClientRect().width / element.offsetWidth
  const listening = new AbortController()
  const { signal } = listening
  let moved = false
  element.setPointerCapture(event.pointerId)
  element.addEventListener('pointermove', ({ clientX, clientY }) => {
    const x = clientX - event.clientX
    const y = clientY - event.clientY
    if (!moved && Math.hypot(x, y) < 5) return
    moved = true
    onMove({ x: x / scale, y: y / scale })
  }, { signal })
  for (const end of ['pointerup', 'lostpointercapture']) {
    element.addEventListener(end, () => listening.abort(), { signal })
  }
  return () => moved
}
