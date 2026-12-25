// Pinta las tres páginas en Node con contenido modificado, como lo dejaría el panel
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const server = await createServer({ root, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' })
after(() => server.close())

const load = async (path) => (await server.ssrLoadModule(path)).default
const content = await load(fileURLToPath(new URL('../../content/content.json', import.meta.url)))
const original = structuredClone(content)
const pages = ['/src/home/Home.vue', '/src/software/Software.vue', '/src/arte/Arte.vue']
const render = async () => {
  const html = []
  for (const page of pages) html.push(await renderToString(createSSRApp(await load(page))))
  return html.join('\n')
}
const restore = () => Object.assign(content, structuredClone(original))

test('lo que no tiene imagen no deja un hueco roto', async () => {
  restore()
  for (const section of content.home.sections) for (const item of section.items ?? []) item.image = ''
  for (const project of content.software.projects) Object.assign(project, { media: '', icon: '', badge_image: '' })
  for (const section of content.arte.sections) if (section.type === 'about') section.image = ''
  const html = await render()
  assert.ok(!html.includes('src=""'), 'hay un src vacío')
  assert.ok(!/url\((''|&#39;&#39;)?\)/.test(html), 'hay un fondo url() vacío')
})

test('con todo vacío u oculto las páginas siguen pintándose', async () => {
  restore()
  const { home, software, arte } = content
  home.hero.skills = []
  for (const section of home.sections) section.visible = false
  software.projects = []
  software.carousel = []
  arte.cosmos = []
  arte.sections = []
  const html = await render()
  assert.ok(!html.includes('class="section"'), 'una sección oculta se pintó')
})

test('el logo es el nombre escrito a mano en las tres páginas', async () => {
  restore()
  content.home.logo = ['NOMBRE', 'APELLIDO']
  for (const page of pages) {
    const html = await renderToString(createSSRApp(await load(page)))
    assert.ok(html.includes('aria-label="NOMBRE APELLIDO"'), `${page} no muestra el logo`)
    assert.ok(!/class="logo-text[^"]*"[^>]*>AH</.test(html), `${page} sigue con el logo AH`)
  }
})

test('la portada abre con el saludo, el nombre y el rostro, antes de la credencial', async () => {
  restore()
  content.home.intro.name = 'MARÍA'
  const html = await renderToString(createSSRApp(await load(pages[0])))
  assert.ok(html.includes('aria-label="¡Hola! Soy MARÍA"'), 'falta el saludo')
  assert.ok(html.includes(`href="${content.home.intro.face}"`), 'falta el rostro')
  assert.ok(html.indexOf('id="inicio"') < html.indexOf('id="credencial"'), 'orden de la portada')
})

test('la barra trae la lente de vidrio y el botón para ajustarlo en las tres páginas', async () => {
  restore()
  for (const page of pages) {
    const html = await renderToString(createSSRApp(await load(page)))
    assert.ok(html.includes('class="nav-lens"'), `${page} sin lente`)
    assert.ok(html.includes('aria-label="Ajustar el vidrio líquido"'), `${page} sin ajustes`)
  }
})

test('los adornos Y2K salen en las tres páginas y se pueden apagar', async () => {
  for (const visible of [true, false]) {
    restore()
    content.y2k.visible = visible
    for (const page of pages) {
      const html = await renderToString(createSSRApp(await load(page)))
      assert.equal(html.includes('class="pixel-icon'), visible, `${page} con visible=${visible}`)
    }
  }
})

test('los iconos Y2K son imágenes que existen, y la entrada no lleva adornos', async () => {
  restore()
  for (const page of pages) {
    const html = await renderToString(createSSRApp(await load(page)))
    const icons = [...html.matchAll(/src="\/img\/y2k\/([^"]+)"/g)].map((match) => match[1])
    assert.ok(icons.length, `${page} sin iconos`)
    for (const icon of icons) assert.ok(existsSync(new URL(`../public/img/y2k/${icon}`, import.meta.url)), `${page}: ${icon}`)
  }
  const home = await renderToString(createSSRApp(await load(pages[0])))
  const intro = home.slice(home.indexOf('id="inicio"'), home.indexOf('id="credencial"'))
  assert.ok(intro && !intro.includes('y2k-decor'), 'la entrada tiene adornos')
})

test('el globo que sigue al puntero sale una vez por página y se puede apagar', async () => {
  for (const visible of [true, false]) {
    restore()
    content.cursor.visible = visible
    for (const page of pages) {
      const html = await renderToString(createSSRApp(await load(page)))
      assert.equal(html.match(/class="follower /g)?.length ?? 0, visible ? 1 : 0, `${page} con visible=${visible}`)
    }
  }
})

test('todos los iconos recortados salen en alguna página', async () => {
  restore()
  const html = await render()
  const used = new Set([...html.matchAll(/src="\/img\/y2k\/([^"]+)"/g)].map((match) => match[1]))
  const unused = readdirSync(new URL('../public/img/y2k/', import.meta.url)).filter((file) => !used.has(file))
  assert.deepEqual(unused, [])
})

test('la pantalla de la credencial lleva el nombre en grande y tu descripción', async () => {
  restore()
  content.home.hero.about = 'Texto de prueba sobre mí'
  const home = await renderToString(createSSRApp(await load(pages[0])))
  const section = home.slice(home.indexOf('id="credencial"'), home.indexOf('class="skills-section'))
  const name = section.slice(section.indexOf('class="hero-name"'))
  assert.ok(section.includes('class="hero-name"'), 'falta el nombre grande')
  assert.ok(name.includes(`aria-label="${content.home.logo.join(' ')}"`), 'el nombre grande no es el rotulado')
  assert.ok(name.includes('Texto de prueba sobre mí'), 'falta la descripción')
})

const i18n = () => server.ssrLoadModule('/src/shared/i18n.js')
const renderHome = async () => renderToString(createSSRApp(await load(pages[0])))

test('en inglés salen las traducciones y lo que no la tiene se queda en español', async () => {
  restore()
  content.home.hero.about = 'Sobre mí de prueba'
  content.home.hero.cv_label = 'Sin traducir'
  // "experiencia" es además el id de una sección: los ids y enlaces no se traducen
  content.en = { 'Sobre mí de prueba': 'Test about me', experiencia: 'experience' }
  const { useLang } = await i18n()
  useLang('en')
  try {
    const home = await renderHome()
    assert.ok(home.includes('Test about me'), 'no salió la traducción')
    assert.ok(home.includes('Sin traducir'), 'se perdió un texto sin traducción')
    assert.ok(home.includes('id="experiencia"'), 'se tradujo un identificador')
  } finally {
    useLang('es')
  }
})

test('en inglés los textos fijos de las plantillas también cambian', async () => {
  restore()
  const { useLang } = await i18n()
  useLang('en')
  try {
    const html = await render()
    for (const spanish of ['Primer nombre', 'Enviar', 'Identificación', 'Canales', 'Colofón', 'Escribe tu mensaje',
      'Ajustar el vidrio', 'Abrir menú', 'Tu empresa', 'correo@ejemplo.com', 'alt="proyectos"']) {
      assert.ok(!html.includes(spanish), `sigue en español: ${spanish}`)
    }
  } finally {
    useLang('es')
  }
})

test('cada texto fijo que pasa por t() tiene su inglés', async () => {
  const UI = await load('/src/shared/ui.en.js')
  const { SLIDERS, SWITCHES } = await server.ssrLoadModule('/src/glass/settings.js')
  const src = new URL('../src/', import.meta.url)
  const vue = readdirSync(src, { recursive: true }).filter((file) => file.endsWith('.vue'))
  const fixed = vue.flatMap((file) => [...readFileSync(new URL(file.replaceAll('\\', '/'), src), 'utf8').matchAll(/\bt\('([^']+)'\)/g)].map((m) => m[1]))
  assert.ok(fixed.length > 10, 'las plantillas no usan t()')
  const missing = [...fixed, ...[...SLIDERS, ...SWITCHES].map((item) => item.label)].filter((text) => !UI[text])
  assert.deepEqual(missing, [])
})

test('la barra trae el switch de idioma en las tres páginas', async () => {
  restore()
  const { useLang } = await i18n()
  try {
    for (const [lang, checked] of [['es', 'false'], ['en', 'true']]) {
      useLang(lang)
      for (const page of pages) {
        const html = await renderToString(createSSRApp(await load(page)))
        assert.match(html, new RegExp(`lang-switch[^>]*role="switch"[^>]*aria-checked="${checked}"`), `${page} en ${lang}`)
      }
    }
  } finally {
    useLang('es')
  }
})

// en el servidor de desarrollo dos importaciones del JSON pueden acabar siendo dos copias: solo se traduce una
test('solo i18n.js importa content.json; lo demás lo recibe ya traducido', () => {
  const src = new URL('../src/', import.meta.url)
  const importers = readdirSync(src, { recursive: true })
    .filter((file) => /\.(vue|js)$/.test(file))
    .filter((file) => /from '[./]*content\/content\.json'/.test(readFileSync(new URL(file.replaceAll('\\', '/'), src), 'utf8')))
    .map((file) => file.replaceAll('\\', '/'))
  assert.deepEqual(importers, ['shared/i18n.js'])
})

test('las cards de experiencia son ventanas de Windows 98 con el título en la barra', async () => {
  restore()
  const cards = content.home.sections.find((section) => section.type === 'cards')
  cards.visible = true
  cards.items = [{ title: 'VENTANA', date: 'HOY', text: 'CUERPO', image: '', visible: true }]
  const html = await renderToString(createSSRApp(await load(pages[0])))
  const card = html.slice(html.indexOf('class="exp-card'), html.indexOf('CUERPO'))
  assert.match(card, /^class="exp-card y2k-window/)
  // los botones son de adorno: un lector de pantalla no los lee
  assert.match(card, /class="y2k-bar"><h3>VENTANA<\/h3>(<i aria-hidden="true">.<\/i>){3}<\/div>/)
  assert.ok(card.indexOf('VENTANA') < card.indexOf('HOY'), 'la fecha va en el cuerpo de la ventana')
})

test('las opciones del menú entran una tras otra en las tres páginas', async () => {
  restore()
  for (const page of pages) {
    const html = await renderToString(createSSRApp(await load(page)))
    const links = html.match(/<a [^>]*class="nav-link[^>]*>/g) ?? []
    assert.ok(links.length > 1, `${page} sin enlaces`)
    assert.deepEqual(links.map((tag) => tag.match(/--i:(\d+)/)?.[1]), links.map((_, i) => String(i)), `${page} sin orden de entrada`)
  }
})

test('cada programa es un icono del monitor, y solo los marcados tienen además sección abajo', async () => {
  restore()
  const [base] = content.software.projects
  content.software.projects = [
    { ...base, id: 'uno', name: 'CON_SECCION', visible: true, section: true },
    { ...base, id: 'dos', name: 'SOLO_ICONO', visible: true, section: false },
  ]
  const html = await renderToString(createSSRApp(await load(pages[1])))
  assert.equal((html.match(/class="os-icon"/g) ?? []).length, 2)
  assert.ok(html.includes('id="proyecto-uno"'), 'falta la sección marcada')
  assert.ok(!html.includes('id="proyecto-dos"'), 'salió una sección que no estaba marcada')
})

test('la ventana de un programa trae toda su información y se puede cerrar', async () => {
  const window_ = await load('/src/monitor/ProjectWindow.vue')
  const project = { id: 'x', name: 'NOMBRE', paragraphs: ['**UNO**', 'DOS'], media_type: 'image', media: '/img/x.png',
    links: [{ label: 'ENLACE', href: 'https://example.com' }], caption: 'PIE' }
  const html = await renderToString(createSSRApp(window_, { project }))
  for (const part of ['NOMBRE', '<strong>UNO</strong>', 'DOS', 'src="/img/x.png"', 'href="https://example.com"', 'ENLACE', 'PIE']) {
    assert.ok(html.includes(part), `falta ${part}`)
  }
  for (const label of ['Minimizar', 'Maximizar', 'Cerrar']) assert.ok(html.includes(`aria-label="${label}"`), `falta ${label}`)
  const video = await renderToString(createSSRApp(window_, { project: { ...project, media_type: 'video', media: '/v.mp4' } }))
  assert.match(video, /<video[^>]*src="\/v\.mp4"/)
  const empty = await renderToString(createSSRApp(window_, { project: { ...project, media: '', paragraphs: [], links: [], caption: '' } }))
  assert.ok(!/<img|<video|<a |<p[ >]/.test(empty), 'la ventana vacía deja huecos')
})

test('el logo de Windows XP ya no sale en ninguna página', async () => {
  restore()
  assert.ok(!(await render()).includes('windows-xp'))
})

test('los iconos se ordenan en columnas, como en un escritorio, y crecen en filas si hacen falta', async () => {
  for (const [count, rows] of [[2, 4], [12, 4], [20, 5]]) {
    restore()
    const [base] = content.software.projects
    content.software.projects = Array.from({ length: count }, (_, i) => ({ ...base, id: `p${i}`, visible: true, section: false }))
    const html = await renderToString(createSSRApp(await load(pages[1])))
    assert.match(html, new RegExp(`class="os-icons" style="--rows:${rows};?"`), `${count} programas`)
  }
})

test('la barra de tareas trae internet, sonido y fecha y hora', async () => {
  restore()
  const html = await renderToString(createSSRApp(await load(pages[1])))
  for (const label of ['Internet', 'Sonido', 'Fecha y hora']) assert.ok(html.includes(`aria-label="${label}"`), `falta ${label}`)
  assert.match(html, /<time[^>]*>\d{1,2}:\d{2}/)
})

test('un programa que solo tiene logo no lo repite: la fecha va bajo el título', async () => {
  const window_ = await load('/src/monitor/ProjectWindow.vue')
  const project = { id: 'x', name: 'NOMBRE', icon: '/img/x.png', paragraphs: ['TEXTO'], media_type: 'image', media: '/img/x.png', links: [], caption: 'FECHA' }
  const html = await renderToString(createSSRApp(window_, { project }))
  const images = (page) => (page.slice(page.indexOf('os-doc')).match(/<img/g) ?? []).length
  assert.equal(images(html), 1)
  assert.ok(!html.includes('<figure'), 'el logo salió también como figura')
  assert.ok(html.indexOf('FECHA') < html.indexOf('TEXTO'), 'la fecha va antes del texto')
  // sin texto, el logo se ve grande
  const bare = await renderToString(createSSRApp(window_, { project: { ...project, paragraphs: [], caption: '' } }))
  assert.equal(images(bare), 1)
  assert.ok(bare.includes('<figure'))
})

test('la barra de la ventana lleva el icono del programa', async () => {
  const window_ = await load('/src/monitor/ProjectWindow.vue')
  const project = { id: 'x', name: 'NOMBRE', icon: '/img/x.png', paragraphs: ['TEXTO'], media_type: 'image', media: '', links: [], caption: '' }
  const html = await renderToString(createSSRApp(window_, { project }))
  assert.ok(html.slice(html.indexOf('y2k-bar'), html.indexOf('os-doc')).includes('src="/img/x.png"'))
})

test('los iconos del escritorio no usan el arrastre de imágenes del navegador, que impediría moverlos', async () => {
  restore()
  const html = await renderToString(createSSRApp(await load(pages[1])))
  const icons = html.slice(html.indexOf('class="os-icons"'), html.indexOf('class="os-taskbar"'))
  assert.equal(icons.match(/<img/g).length, icons.match(/<img[^>]*draggable="false"/g)?.length)
})

const programs = [{ id: 'a', name: 'UNO', icon: '/img/a.png' }, { id: 'b', name: 'DOS', icon: '/img/b.png' }]

test('la barra de tareas empieza con Inicio y la bandera de Windows', async () => {
  restore()
  const html = await renderToString(createSSRApp(await load(pages[1])))
  const start = html.match(/<button[^>]*class="os-start"[^>]*>[\s\S]*?<\/button>/)?.[0]
  assert.ok(start, 'no hay botón de inicio')
  assert.ok(start.includes('aria-expanded="false"'))
  assert.ok(start.includes('src="/monitor/icons/windows.png"'))
  assert.match(start, />\s*Inicio\s*</)
  assert.ok(existsSync(new URL('../public/monitor/icons/windows.png', import.meta.url)))
})

test('el menú Inicio ofrece el portafolio de proyectos y cada programa con su icono', async () => {
  const html = await renderToString(createSSRApp(await load('/src/monitor/StartMenu.vue'), { programs }))
  for (const text of ['Portafolio de proyectos', 'UNO', 'DOS', '/img/a.png', '/img/b.png']) assert.ok(html.includes(text), `falta ${text}`)
})

test('el administrador Portafolio de proyectos muestra todos los programas como iconos', async () => {
  const project = { id: 'manager', name: 'Portafolio de proyectos', icon: '/img/y2k/programs.png', programs }
  const html = await renderToString(createSSRApp(await load('/src/monitor/ProjectWindow.vue'), { project }))
  assert.equal((html.match(/class="os-program"/g) ?? []).length, 2)
  assert.ok(html.includes('UNO') && html.includes('DOS'))
  assert.ok(!html.includes('os-doc'))
})

test('de las ventanas abiertas solo suena la activa', async () => {
  const { sound } = await server.ssrLoadModule('/src/monitor/sound.js')
  const window_ = await load('/src/monitor/ProjectWindow.vue')
  const project = { id: 'x', name: 'NOMBRE', icon: '', paragraphs: [], media_type: 'video', media: '/v.mp4', links: [], caption: '' }
  const video = async (active) => (await renderToString(createSSRApp(window_, { project, active }))).match(/<video[^>]*>/)[0]
  sound.muted = false
  assert.ok((await video(false)).includes(' muted'), 'una ventana de fondo sonaría')
  assert.ok(!(await video(true)).includes(' muted'))
  sound.muted = true
})

test('los campos del formulario de contacto tienen nombre, son obligatorios los marcados y hay trampa para robots', async () => {
  restore()
  const form = (await renderHome()).match(/<form class="contact-form[\s\S]*?<\/form>/)[0]
  for (const name of ['nombre', 'apellido', 'email', 'company', 'message', 'trampa']) {
    assert.ok(form.includes(`name="${name}"`), `falta el campo ${name}`)
  }
  assert.equal(form.match(/\srequired/g)?.length, 3)
})
