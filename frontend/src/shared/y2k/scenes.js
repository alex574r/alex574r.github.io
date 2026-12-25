// Dónde va cada adorno. `at` es la posición dentro de la sección, `size` el ancho en px,
// `wide` lo que se quita en el móvil, y `window` una ventanita en vez de un icono.
// La entrada (la del rostro) no lleva adornos.
const icon = (name, size, at, wide) => ({ icon: name, size, at, wide })
const win = (kind, size, at) => ({ window: kind, size, at, wide: true })

export const SCENES = {
  // ── Inicio ──
  badge: [
    icon('globe', 42, { left: '5%', top: '14%' }),
    icon('star', 64, { right: '7%', top: '17%' }),
    icon('computer', 62, { left: '52%', top: '20%' }, true),
    icon('folder', 52, { left: '54%', top: '66%' }, true),
    icon('phone', 62, { right: '6%', top: '55%' }, true),
  ],
  cards: [
    win('message', 210, { right: '5%', top: '128px' }),
    icon('globe', 34, { right: '0.8%', top: '84px' }),
    icon('programs', 46, { left: '0.8%', top: '32%' }, true),
    icon('floppy', 46, { right: '0.8%', top: '46%' }, true),
    icon('chip', 46, { left: '0.8%', top: '66%' }, true),
    icon('settings', 44, { right: '0.8%', top: '76%' }, true),
  ],
  list: [
    icon('ie', 36, { right: '22%', top: '116px' }),
    icon('cd', 56, { right: '9%', top: '120px' }),
    icon('cursor', 20, { right: '6%', top: '184px' }, true),
    icon('notepad', 46, { left: '0.8%', top: '28%' }, true),
    icon('write', 46, { right: '0.8%', top: '42%' }, true),
    icon('calendar', 46, { left: '0.8%', top: '58%' }, true),
    icon('winrar', 46, { right: '0.8%', top: '70%' }, true),
  ],
  projects: [
    icon('folder-open', 54, { right: '24%', top: '104px' }),
    icon('arrow', 18, { right: '22%', top: '160px' }),
    win('loading', 200, { right: '4%', top: '116px' }),
    icon('save', 46, { left: '0.8%', top: '40%' }, true),
    icon('cd-drive', 46, { right: '0.8%', top: '56%' }, true),
    icon('screensaver', 46, { left: '0.8%', top: '72%' }, true),
  ],
  contact: [
    icon('phone', 56, { right: '14%', top: '72px' }),
    icon('orb', 42, { right: '26%', top: '124px' }),
    icon('speaker', 46, { right: '5%', top: '130px' }, true),
    icon('warning', 46, { left: '0.8%', top: '58%' }, true),
    icon('audio', 42, { right: '0.8%', top: '60%' }, true),
    icon('pet-pink', 44, { left: '0.8%', top: '82%' }, true),
    icon('pet-blue', 44, { right: '0.8%', top: '82%' }, true),
  ],

  // ── Arte ──
  arteHero: [
    icon('palette', 48, { left: '31%', top: '22%' }),
    icon('cursor', 20, { right: '30%', top: '27%' }),
    icon('cd', 34, { right: '33%', bottom: '24%' }),
    icon('star', 58, { left: '7%', top: '18%' }, true),
    icon('vinyl', 72, { right: '7%', bottom: '10%' }, true),
    win('message', 190, { left: '5%', bottom: '8%' }),
  ],
  about: [
    icon('arrow', 20, { right: '22%', top: '80px' }),
    icon('paint-tools', 46, { left: '0.8%', top: '22%' }, true),
    icon('headphones', 46, { right: '0.8%', top: '34%' }, true),
    icon('tree', 80, { right: '4%', bottom: '6%' }, true),
  ],
  gallery: [
    win('message', 210, { right: '5%', top: '128px' }),
    icon('vinyl', 46, { left: '0.8%', top: '30%' }, true),
    icon('audio', 44, { right: '0.8%', top: '52%' }, true),
    icon('minecraft', 46, { right: '0.8%', top: '68%' }, true),
  ],
  links: [
    icon('paint', 230, { right: '12%', top: '72px' }, true),
    icon('globe', 40, { left: '0.8%', top: '62%' }, true),
  ],

  // ── Software ──
  monitor: [
    icon('ie', 40, { left: '20%', top: '15%' }, true),
    icon('cursor', 20, { right: '21%', top: '38%' }),
    icon('folder', 58, { left: '9%', top: '22%' }, true),
    win('loading', 190, { left: '5%', top: '52%' }),
    icon('hand', 30, { left: '22%', top: '76%' }, true),
    icon('globe', 58, { right: '12%', top: '22%' }, true),
    icon('cd', 56, { right: '8%', top: '56%' }, true),
  ],
  softwareHead: [
    icon('globe', 40, { left: '22%', top: '100px' }),
    icon('ie', 36, { right: '22%', top: '190px' }),
    icon('computer', 56, { left: '10%', top: '130px' }, true),
    icon('folder-vista', 44, { right: '11%', top: '108px' }, true),
  ],
  softwareIntro: [
    icon('cursor', 24, { right: '16%', bottom: '16%' }),
    icon('cd', 40, { left: '14%', bottom: '14%' }),
    win('loading', 200, { left: '4%', top: '34%' }),
    icon('computer', 74, { right: '9%', top: '32%' }, true),
  ],
  projectA: [
    icon('globe', 34, { right: '22%', top: '118px' }),
    icon('floppy', 50, { right: '9%', top: '128px' }),
    icon('window', 46, { left: '0.8%', top: '36%' }, true),
    icon('settings', 46, { right: '0.8%', top: '56%' }, true),
  ],
  projectB: [
    win('message', 210, { right: '5%', top: '128px' }),
    icon('cd-drive', 46, { left: '0.8%', top: '32%' }, true),
    icon('arrow', 18, { left: '0.8%', top: '64%' }, true),
    icon('lighter', 46, { right: '0.8%', top: '72%' }, true),
  ],

  footer: [
    icon('trash', 34, { right: '3%', top: '10px' }),
    icon('start', 90, { left: '2%', bottom: '14px' }, true),
    icon('cd', 32, { right: '22%', bottom: '16px' }, true),
  ],
}
