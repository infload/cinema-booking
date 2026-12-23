import { useEffect, useState } from 'react'
import { api } from '../api'
import AdminBar from '../AdminBar.jsx'
import { full } from '../format'

export default function AdminBookings() {
  const [events, setEvents] = useState([])
  const [sessions, setSessions] = useState([])
  const [eventId, setEventId] = useState('')
  const [sessionId, setSessionId] = useState('')
  const [date, setDate] = useState('')
  const [list, setList] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/events?pageSize=50').then(r => setEvents(r.items)).catch(() => {})
  }, [])

  useEffect(() => {
    setSessionId('')
    if (!eventId) {
      setSessions([])
      return
    }
    api('/events/' + eventId + '?all=true').then(r => setSessions(r.sessions)).catch(() => {})
  }, [eventId])

  function load() {
    const p = new URLSearchParams()
    if (eventId) p.set('eventId', eventId)
    if (sessionId) p.set('sessionId', sessionId)
    if (date) p.set('date', date)
    api('/bookings?' + p).then(setList).catch(e => setError(e.message))
  }

  useEffect(load, [eventId, sessionId, date])

  async function cancel(b) {
    if (!window.confirm('Отменить бронь ' + b.code + '? Места освободятся.')) return
    setError('')
    try {
      await api('/bookings/' + b.id, 'DELETE')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <AdminBar />
      <div className="filters">
        <label>
          Мероприятие
          <select value={eventId} onChange={e => setEventId(e.target.value)}>
            <option value="">Все</option>
            {events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
        </label>
        <label>
          Сеанс
          <select value={sessionId} onChange={e => setSessionId(e.target.value)} disabled={!eventId}>
            <option value="">Все</option>
            {sessions.map(s => <option key={s.id} value={s.id}>{full(s.startsAt)}</option>)}
          </select>
        </label>
        <label>
          Дата сеанса
          <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        </label>
      </div>

      {error && <p className="err">{error}</p>}
      {list && list.length === 0 && <p className="notice">Бронирований по этим условиям нет.</p>}

      {list && list.length > 0 && (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Код</th><th>Мероприятие и сеанс</th><th>Места</th><th>Гость</th><th>Создана</th><th></th>
              </tr>
            </thead>
            <tbody>
              {list.map(b => (
                <tr key={b.id}>
                  <td><b>{b.code}</b></td>
                  <td>{b.event}<br />{full(b.startsAt)}</td>
                  <td>{b.places}<br />{b.total} ₽</td>
                  <td>{b.name}<br />{b.email}<br />{b.phone}</td>
                  <td>{full(b.createdAt)}</td>
                  <td>
                    {b.cancelled
                      ? <span className="stamp">Отменена</span>
                      : <button className="btn small danger" onClick={() => cancel(b)}>Отменить</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
