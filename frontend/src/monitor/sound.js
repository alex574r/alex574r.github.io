// Sonido de la computadora: lo cambia la bandeja y lo usan los videos de las ventanas. Empieza en silencio.
import { reactive } from 'vue'

export const sound = reactive({ muted: true, volume: 0.6 })
