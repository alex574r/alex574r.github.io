// Formulario de contacto: Web3Forms reenvía cada mensaje al correo ligado a la clave.
// La clave es pública por diseño (va en la página); se cambia en el panel, sección Contacto.
export const ENDPOINT = 'https://api.web3forms.com/submit'

// data: los campos tal como se llaman en el formulario. Devuelve 'sent', 'off' (sin clave) o 'error'
export async function sendContact(key, data, request = fetch) {
  if (!key) return 'off'
  // nadie ve la trampa: si viene marcada es un robot; no se envía y tampoco se le avisa
  if (data.trampa) return 'sent'
  const { nombre, apellido, email, company, message } = data
  try {
    const response = await request(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: key, subject: 'Mensaje desde tu portafolio',
        name: `${nombre} ${apellido}`.trim(), email, company, message,
      }),
    })
    return response.ok ? 'sent' : 'error'
  } catch {
    return 'error'
  }
}
