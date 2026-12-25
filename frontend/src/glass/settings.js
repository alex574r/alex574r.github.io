// Ajustes del vidrio que puede cambiar quien visita (como en Convx).
// Los valores de partida vienen de content.json; los límites son los mismos que valida app/schema.py.
export const SLIDERS = [
  { key: 'blur', label: 'Desenfoque', min: 0, max: 20, step: 1 },
  { key: 'saturation', label: 'Viveza', min: 0, max: 3, step: 0.1 },
  { key: 'bevel', label: 'Altura de la lente', min: 4, max: 60, step: 1 },
  { key: 'amount', label: 'Refracción', min: 0, max: 80, step: 1 },
]
export const SWITCHES = [
  { key: 'chromatic', label: 'Aberración cromática' },
  { key: 'depth', label: 'Efecto de profundidad' },
]

/** `saved` sale de localStorage: solo entra lo que tenga el tipo correcto, recortado a sus límites. */
export function mergeGlass(base, saved) {
  const result = { ...base }
  for (const { key, min, max } of SLIDERS) {
    if (Number.isFinite(saved?.[key])) result[key] = Math.min(max, Math.max(min, saved[key]))
  }
  for (const { key } of SWITCHES) {
    if (typeof saved?.[key] === 'boolean') result[key] = saved[key]
  }
  return result
}
