import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { day, time } from '../format'

export default function EventPage() {
  const { id } = useParams()
  const [e, setE] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/events/' + id).then(setE).catch(x => setError(x.message))
  }, [id])

  if (error) return <p className="err">{error}</p>
  if (!e) return <p className="notice">Загрузка</p>

  const days = []
  const halls = []
  for (const s of e.sessions) {
    const key = s.startsAt.slice(0, 10)
    let g = days.find(x => x.key === key)
    if (!g) {
      g = { key, title: day(s.startsAt), list: [] }
      days.push(g)
    }
    g.list.push(s)
    if (!halls.find(h => h.id === s.hallId)) {
      halls.push({ id: s.hallId, name: s.hall, address: s.address })
    }
  }

  return (
    <>
      <Link to="/" className="back">Афиша</Link>

      <h1>{e.title}</h1>
      <p className="meta">{e.genre}, {e.duration} мин, {e.ageRating}+</p>

      <div className="cols">
        <div className="panel">
          <h2>О мероприятии</h2>
          <p>{e.description}</p>
          {halls.length > 0 && (
            <>
              <h2>Площадка</h2>
              {halls.map(h => <p key={h.id}><b>{h.name}</b>, {h.address}</p>)}
            </>
          )}
        </div>

        <div className="panel">
          <h2>Сеансы</h2>
          {days.length === 0 && <p>Ближайших сеансов нет.</p>}
          {days.map(g => (
            <div className="day" key={g.key}>
              <h3>{g.title}</h3>
              <div className="times">
                {g.list.map(s => (
                  <Link to={'/session/' + s.id} className="slot" key={s.id}>
                    {time(s.startsAt)}
                    <small>{s.price} ₽</small>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
