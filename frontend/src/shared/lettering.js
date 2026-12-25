// Rotulado a mano del logo: mayúsculas trazadas (alto 10) para dibujarlas con trazo grueso y redondo.
// Cada letra: [ancho, trazo SVG]
const O = 'M3.8 0.2C-1.2 0.6-1.3 10 3.8 10C8.8 10 8.8-0.3 3.2 0.3'
const GLYPHS = {
  A: [7.4, 'M0 10C1 7 2.4 2.2 3.6 0.5C4.2-0.3 4.9 0.2 5.4 1.4L7.4 10M1.6 6.8L6 6.2'],
  B: [6.8, 'M0.5 0.2L0.7 10M0.4 0.3C7.4-0.9 7.8 4.6 1.2 5C8.6 4.4 8.8 10.8 0.7 9.9'],
  C: [6.8, 'M6.6 1.5C4.4-1 0 0.5 0 5.2C0 10.4 4.8 11.2 6.8 8.6'],
  D: [7, 'M0.7 0.3L0.9 9.9M0.2 0.6C9.2-1.2 9.6 10 0.4 9.8'],
  E: [6.2, 'M5.8 0.2L0.6 0.6L0.9 9.8L6.2 9.3M0.8 5.1L4.8 4.7'],
  F: [5.8, 'M5.8 0.2L0.6 0.6L0.9 10M0.8 5.1L4.8 4.7'],
  G: [7, 'M6.6 1.5C4.4-1 0 0.5 0 5.2C0 10.6 6 11 6.8 8L6.9 5.6L4.2 5.8'],
  H: [6.4, 'M0.4 0.3L0.8 10M6 0L6.4 9.8M0.6 5.4L6.2 4.7'],
  I: [2.4, 'M1 0.2L1.4 9.9'],
  J: [5.6, 'M5.2 0.1L5.4 7C5.4 11 0.6 11.2 0.2 7.6'],
  K: [6.2, 'M0.5 0.2L0.8 10M5.8 0.2L0.9 5.8L6.2 9.9'],
  L: [5.8, 'M0.5 0.2C0.6 3.5 0.7 7 1 9.6C3 10 4.4 9.7 5.8 9.3'],
  M: [8.4, 'M0.2 10L0.9 0.5L4.2 6.2L7.5 0.3L8.3 10'],
  N: [6.6, 'M0.4 10L0.6 0.7C2.4 3.6 4.4 6.6 6.2 9.8L6.6 0.1'],
  O: [7.4, O],
  P: [6.4, 'M0.6 0.2L0.9 10M0.3 0.5C8.6-1 8.6 6.4 0.9 5.7'],
  Q: [7.6, `${O}M4.6 7L7.6 10.6`],
  R: [6.4, 'M0.6 0.2L0.9 10M0.3 0.5C8.4-1 8.4 5.8 1.1 5.5L6.4 9.9'],
  S: [6.2, 'M5.8 1.3C3.6-1 0 0.4 0.4 2.8C0.8 5.6 6 4.4 6.2 7.2C6.4 10.4 1.8 11 0 8.8'],
  T: [6.8, 'M0 0.7L6.8 0.2M3.4 0.6L3.7 10'],
  U: [6.4, 'M0.4 0.2L0.6 6.6C0.8 11 6 11 6.2 6.4L6.2 0'],
  V: [6.8, 'M0.1 0.3L3.2 9.9L6.7 0.1'],
  W: [9.4, 'M0.1 0.3L2.3 9.9L4.7 3.6L7.1 9.9L9.3 0.1'],
  X: [6.4, 'M0.4 0.3L6.2 9.9M6.2 0.1L0.3 9.9'],
  Y: [6.6, 'M0.1 0.3L3.2 5L6.5 0.1M3.2 5L3.4 10'],
  Z: [6.4, 'M0.5 0.7L6 0.2L0.5 9.7L6.3 9.3'],
}
// tildes sobre una letra de ancho w
const MARKS = {
  '\u0301': (w) => `M${w / 2 - 0.3}-2.4L${w / 2 + 1.5}-3.8`,
  '\u0303': (w) => `M${w / 2 - 2}-2.2C${w / 2 - 0.8}-3.8 ${w / 2 + 0.6}-1.4 ${w / 2 + 2}-3`,
  '\u0308': (w) => `M${w / 2 - 1.6}-2.6h0.1M${w / 2 + 1.6}-2.6h0.1`,
}
const GAP = 1.9
const LINE = 15

export function layoutName(words) {
  const letters = []
  let width = 0
  words.forEach((word, row) => {
    let x = row % 2 ? 3 : 0 // la segunda línea, un poco metida
    for (const char of word.toUpperCase().normalize('NFC')) {
      if (char === ' ') {
        x += 4
        continue
      }
      const [base, mark] = char.normalize('NFD')
      const [w, d] = GLYPHS[base] ?? [7, null] // sin trazo (cifras, signos): se escribe con la fuente
      letters.push({ char, x, y: row * LINE, w, d: d && d + (MARKS[mark]?.(w) ?? '') })
      x += w + GAP
    }
    width = Math.max(width, x - GAP)
  })
  return { letters, width, height: (words.length - 1) * LINE + 10 }
}

// Temblor de dibujo a mano: distinto en cada letra y cuadro, igual en cada carga
export function jitter(letter, frame) {
  const noise = (k) => {
    const v = Math.sin((letter * 97 + frame * 13 + k) * 12.9898) * 43758.5453
    return (v - Math.floor(v)) * 2 - 1
  }
  return { dx: noise(1) * 0.35, dy: noise(2) * 0.55, rotate: noise(3) * 4.5 }
}
