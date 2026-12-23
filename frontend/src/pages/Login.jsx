import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function Login() {
  const nav = useNavigate()
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function send(e) {
    e.preventDefault()
    setError('')
    localStorage.removeItem('token')
    try {
      const r = await api('/auth/login', 'POST', { login, password })
      localStorage.setItem('token', r.token)
      nav('/admin/events')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="panel login" onSubmit={send}>
      <h2>Вход для администратора</h2>
      <div className="form">
        <label>Логин<input value={login} onChange={e => setLogin(e.target.value)} required /></label>
        <label>Пароль<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        {error && <p className="err">{error}</p>}
        <button className="btn">Войти</button>
      </div>
    </form>
  )
}
