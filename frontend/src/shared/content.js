export const visible = (list = []) => list.filter((item) => item.visible !== false)

export const navFromSections = (sections = []) =>
  visible(sections).map((s) => ({ label: s.nav_label, href: `#${s.id}` }))

// "a **b** c" → partes de texto; nunca se interpreta HTML
export function boldSegments(text = '') {
  return text
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => ({ text: part, bold: i % 2 === 1 }))
    .filter((part) => part.text)
}

// Los 5 brazos × 10 huecos de la órbita de Arte, llenados en ciclo
export function fillOrbit(images = [], arms = 5, perArm = 10) {
  if (!images.length) return []
  return Array.from({ length: arms }, (_, a) =>
    Array.from({ length: perArm }, (_, i) => images[(a * perArm + i) % images.length]),
  )
}
