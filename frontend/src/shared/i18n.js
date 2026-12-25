// Idioma del sitio. El español es el original: en inglés cada texto se cambia por su traducción
// (content.en para lo que se edita en el panel, ui.en.js para lo fijo de las plantillas).
// Se traduce antes de pintar, así que al cambiar se recarga y todo (cuerda, lente, animaciones) parte de cero.
// ponytail: la clave es el texto en español; si cambia y no se retraduce, en inglés sale en español
import content from '../../../content/content.json'
import UI from './ui.en.js'

// claves que no son texto visible: nunca se traducen
const NOT_TEXT = /(^|_)(id|type|href|icon|path|size|src|image|variant|media|face|photo|logo|key|en)$/

// todos leen el contenido de aquí: así solo hay una copia y ya llega traducida
export default content
export let lang = 'es'

function translate(node, table) {
  for (const [key, value] of Object.entries(node)) {
    if (NOT_TEXT.test(key)) continue
    if (typeof value === 'string') node[key] = table[value] || value
    else if (value && typeof value === 'object') translate(value, table)
  }
}

export function useLang(next) {
  lang = next
  if (next === 'en') translate(content, content.en ?? {})
}

export const t = (text) => (lang === 'en' ? UI[text] || text : text)

// el almacenamiento puede estar bloqueado: entonces el sitio se queda en español
function stored(use) {
  try {
    return use()
  } catch {
    return null
  }
}
const saved = () => (stored(() => localStorage.getItem('lang')) === 'en' ? 'en' : 'es')

export function switchLang() {
  stored(() => {
    localStorage.setItem('lang', lang === 'en' ? 'es' : 'en')
    sessionStorage.setItem('langScroll', scrollY)
  })
  location.reload()
}

if (typeof window !== 'undefined') {
  useLang(saved())
  document.documentElement.lang = lang
  document.title = t(document.title)
  // tras cambiar de idioma, volver al mismo punto de la página
  const at = stored(() => sessionStorage.getItem('langScroll'))
  if (at !== null) {
    stored(() => sessionStorage.removeItem('langScroll'))
    addEventListener('load', () => scrollTo({ top: Number(at), behavior: 'instant' }))
  }
  // "atrás" puede devolver la página guardada en el otro idioma
  addEventListener('pageshow', (event) => event.persisted && saved() !== lang && location.reload())
}
