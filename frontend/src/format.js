export function day(s) {
  return new Date(s).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'short' })
}

export function time(s) {
  return new Date(s).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

export function full(s) {
  return day(s) + ', ' + time(s)
}

export function short(s) {
  return new Date(s).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) + ', ' + time(s)
}
