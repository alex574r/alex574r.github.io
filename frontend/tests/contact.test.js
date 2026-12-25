// Envío del formulario de contacto (src/home/contact.js). Sin red: la petición es de mentira.
import assert from 'node:assert/strict'
import test from 'node:test'
import { ENDPOINT, sendContact } from '../src/home/contact.js'

const form = { nombre: 'Ana', apellido: 'Ruiz', email: 'ana@ejemplo.com', company: '', message: 'Hola' }
function service(ok = true) {
  const calls = []
  return { calls, request: async (url, options) => (calls.push({ url, options }), { ok }) }
}

test('sin clave no se envía nada y se avisa', async () => {
  const { calls, request } = service()
  assert.equal(await sendContact('', form, request), 'off')
  assert.equal(calls.length, 0)
})

test('manda a Web3Forms la clave y lo que escribió el visitante', async () => {
  const { calls, request } = service()
  assert.equal(await sendContact('clave-de-prueba', form, request), 'sent')
  const [{ url, options }] = calls
  assert.equal(url, ENDPOINT)
  assert.equal(options.method, 'POST')
  assert.equal(options.headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(options.body), {
    access_key: 'clave-de-prueba', subject: 'Mensaje desde tu portafolio',
    name: 'Ana Ruiz', email: 'ana@ejemplo.com', company: '', message: 'Hola',
  })
})

test('si un robot marca el campo trampa, no se envía', async () => {
  const { calls, request } = service()
  assert.equal(await sendContact('clave-de-prueba', { ...form, trampa: 'on' }, request), 'sent')
  assert.equal(calls.length, 0)
})

test('si el servicio falla o no hay red, se dice que no se envió', async () => {
  assert.equal(await sendContact('clave-de-prueba', form, service(false).request), 'error')
  assert.equal(await sendContact('clave-de-prueba', form, async () => { throw new Error('sin red') }), 'error')
})
