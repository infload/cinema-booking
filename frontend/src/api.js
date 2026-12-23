export async function api(path, method = 'GET', body) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  const token = localStorage.getItem('token')
  if (token) headers.Authorization = 'Bearer ' + token

  let res
  try {
    res = await fetch('/api' + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    })
  } catch (e) {
    throw new Error('Нет связи с сервером')
  }

  if (res.status === 401 && token) {
    localStorage.removeItem('token')
    window.location.href = '/admin'
  }
  if (res.status === 204) return null

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const err = new Error((data && data.error) || 'Не удалось выполнить запрос')
    err.status = res.status
    throw err
  }
  return data
}
