import { test } from 'node:test'
import assert from 'node:assert/strict'
import { monthDays } from '../src/monitor/calendar.js'

test('el calendario deja los huecos hasta el día en que empieza el mes (semana desde domingo)', () => {
  const days = monthDays(new Date(2026, 11, 24)) // diciembre de 2026 empieza en martes
  assert.deepEqual(days.slice(0, 3), [null, null, 1])
  assert.equal(days.at(-1), 31)
  assert.equal(monthDays(new Date(2028, 1, 1)).at(-1), 29) // bisiesto
})
