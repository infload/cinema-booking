import { useEffect, useState } from 'react'
import { api } from '../api'
import AdminBar from '../AdminBar.jsx'
import { full } from '../format'

const empty = { title: '', description: '', genre: '', duration: 90, ageRating: 12, color: '#ffd23f' }

export default function AdminEvents() {
  const [list, setList] = useState([])
  const [halls, setHalls] = useState([])
  const [cur, setCur] = useState(null)
  const [sessions, setSessions] = useState([])
  const [ses, setSes] = useState(null)
  const [msg, setMsg] = useState('')

  async function loadList() {
    const r = await api('/events?pageSize=50')
    setList(r.items)
  }

  async function open(id) {
    const e = await api('/events/' + id + '?all=true')
    setCur(e)
    setSessions(e.sessions)
    setSes(null)
    setMsg('')
  }

  useEffect(() => {
    loadList().catch(e => setMsg(e.message))
    api('/halls').then(setHalls).catch(() => {})
  }, [])

  function create() {
    setCur({ ...empty })
    setSessions([])
    setSes(null)
    setMsg('')
  }

  async function saveEvent(e) {
    e.preventDefault()
    setMsg('')
    const body = {
      title: cur.title,
      description: cur.description,
      genre: cur.genre,
      duration: Number(cur.duration),
      ageRating: Number(cur.ageRating),
      color: cur.color
    }
    try {
      if (cur.id) {
        await api('/events/' + cur.id, 'PUT', body)
        await open(cur.id)
      } else {
        const r = await api('/events', 'POST', body)
        await open(r.id)
      }
      await loadList()
    } catch (err) {
      setMsg(err.message)
    }
  }

  async function removeEvent() {
    if (!window.confirm('Удалить мероприятие вместе с сеансами и бронями?')) return
    try {
      await api('/events/' + cur.id, 'DELETE')
      setCur(null)
      await loadList()
    } catch (err) {
      setMsg(err.message)
    }
  }

  function newSession() {
    const first = halls.length > 0 ? halls[0].id : ''
    setSes({ hallId: first, startsAt: '', price: 400 })
    setMsg('')
  }

  function editSession(s) {
    setSes({ id: s.id, hallId: s.hallId, startsAt: s.startsAt.slice(0, 16), price: s.price })
    setMsg('')
  }

  async function saveSession(e) {
    e.preventDefault()
    setMsg('')
    const body = { eventId: cur.id, hallId: Number(ses.hallId), startsAt: ses.startsAt, price: Number(ses.price) }
    try {
      if (ses.id) await api('/sessions/' + ses.id, 'PUT', body)
      else await api('/sessions', 'POST', body)
      await open(cur.id)
      await loadList()
    } catch (err) {
      setMsg(err.message)
    }
  }

  async function removeSession(s) {
    if (!window.confirm('Удалить сеанс и все его брони?')) return
    try {
      await api('/sessions/' + s.id, 'DELETE')
      await open(cur.id)
      await loadList()
    } catch (err) {
      setMsg(err.message)
    }
  }

  return (
    <>
      <AdminBar />
      <div className="split">
        <div className="panel">
          <h2>Афиша</h2>
          <button className="btn small" onClick={create}>Новое мероприятие</button>
          <ul className="elist">
            {list.map(e => (
              <li key={e.id}>
                <button className={'item' + (cur && cur.id === e.id ? ' on' : '')} onClick={() => open(e.id)}>
                  <span className="sw" style={{ background: e.color }}></span>
                  {e.title}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          {msg && <p className="err">{msg}</p>}
          {!cur && <p className="notice">Выберите мероприятие слева или создайте новое.</p>}

          {cur && (
            <form className="panel" onSubmit={saveEvent}>
              <h2>{cur.id ? 'Редактирование' : 'Новое мероприятие'}</h2>
              <div className="form">
                <label>Название<input value={cur.title} onChange={e => setCur({ ...cur, title: e.target.value })} required /></label>
                <label>Описание<textarea rows="3" value={cur.description} onChange={e => setCur({ ...cur, description: e.target.value })} /></label>
                <div className="row2">
                  <label>Жанр<input value={cur.genre} onChange={e => setCur({ ...cur, genre: e.target.value })} required /></label>
                  <label>Минут<input type="number" min="1" value={cur.duration} onChange={e => setCur({ ...cur, duration: e.target.value })} /></label>
                </div>
                <div className="row2">
                  <label>Возраст
                    <select value={cur.ageRating} onChange={e => setCur({ ...cur, ageRating: e.target.value })}>
                      <option value="0">0+</option>
                      <option value="6">6+</option>
                      <option value="12">12+</option>
                      <option value="16">16+</option>
                      <option value="18">18+</option>
                    </select>
                  </label>
                  <label>Цвет афиши<input type="color" value={cur.color} onChange={e => setCur({ ...cur, color: e.target.value })} /></label>
                </div>
                <div className="inline">
                  <button className="btn">Сохранить</button>
                  {cur.id && <button type="button" className="btn danger" onClick={removeEvent}>Удалить</button>}
                </div>
              </div>
            </form>
          )}

          {cur && cur.id && (
            <div className="panel gap">
              <h2>Сеансы</h2>
              <button className="btn small" onClick={newSession}>Добавить сеанс</button>
              <div className="tablewrap">
                <table>
                  <thead>
                    <tr><th>Время</th><th>Зал</th><th>Цена</th><th></th></tr>
                  </thead>
                  <tbody>
                    {sessions.map(s => (
                      <tr key={s.id}>
                        <td>{full(s.startsAt)}</td>
                        <td>{s.hall}</td>
                        <td>{s.price} ₽</td>
                        <td className="inline">
                          <button className="btn small alt" onClick={() => editSession(s)}>Изменить</button>
                          <button className="btn small danger" onClick={() => removeSession(s)}>Удалить</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {ses && (
                <form className="form top-gap" onSubmit={saveSession}>
                  <div className="row2">
                    <label>Зал
                      <select value={ses.hallId} onChange={e => setSes({ ...ses, hallId: e.target.value })}>
                        {halls.map(h => <option key={h.id} value={h.id}>{h.name}, {h.rows * h.seatsInRow} мест</option>)}
                      </select>
                    </label>
                    <label>Цена, ₽<input type="number" min="0" value={ses.price} onChange={e => setSes({ ...ses, price: e.target.value })} /></label>
                  </div>
                  <label>Дата и время<input type="datetime-local" value={ses.startsAt} onChange={e => setSes({ ...ses, startsAt: e.target.value })} required /></label>
                  <div className="inline">
                    <button className="btn">Сохранить сеанс</button>
                    <button type="button" className="btn alt" onClick={() => setSes(null)}>Отмена</button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
