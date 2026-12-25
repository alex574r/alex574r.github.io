// Qué muestra el globo que sigue al puntero y dónde se pone.
export function followerKind(target) {
  if (target.closest('.project-card, .gallery-item')) return 'view'
  if (target.closest('a, button, summary, label[for], [role="switch"]')) return 'click'
  return null
}

/** Arriba y a la derecha del puntero; pegado al borde de arriba, debajo. */
export const followerSpot = (x, y) => [x + 13, y < 56 ? y + 24 : y - 43]

/** Rebote elástico para CSS linear(): la misma curva que elastic.out(1, 0.4) de GSAP. */
export const elastic = (t) => (t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1)
