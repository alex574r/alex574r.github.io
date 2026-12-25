// Días del mes para el calendario de la bandeja: un null por cada hueco antes del día 1 (semana desde domingo)
export function monthDays(date) {
  const year = date.getFullYear()
  const month = date.getMonth()
  return [
    ...Array(new Date(year, month, 1).getDay()).fill(null),
    ...Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, i) => i + 1),
  ]
}
