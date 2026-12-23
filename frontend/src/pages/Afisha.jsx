import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { short } from '../format'

const size = 10

export default function Afisha() {
  const [date, setDate] = useState('')
  const [genre, setGenre] = useState('')
  const [age, setAge] = useState('')
  const [page, setPage] = useState(1)
  const [genres, setGenres] = useState([])
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/genres').then(setGenres).catch(() => {})
  }, [])

  useEffect(() => {
    const p = new URLSearchParams({ page, pageSize: size })
    if (date) p.set('date', date)
    if (genre) p.set('genre', genre)
    if (age) p.set('age', age)
    setError('')
    api('/events?' + p).then(setData).catch(e => setError(e.message))
  }, [date, genre, age, page])

  function reset() {
    setDate('')
    setGenre('')
    setAge('')
    setPage(1)
  }

  const pages = data ? Math.ceil(data.total / size) : 1

  return (
    <>
      <h1>Афиша</h1>

      <div className="filters">
        <label>
          Дата
          <input type="date" value={date} onChange={e => { setDate(e.target.value); setPage(1) }} />
        </label>
        <label>
          Жанр
          <select value={genre} onChange={e => { setGenre(e.target.value); setPage(1) }}>
            <option value="">Любой</option>
            {genres.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <label>
          Возраст
          <select value={age} onChange={e => { setAge(e.target.value); setPage(1) }}>
            <option value="">Любой</option>
            <option value="6">6 лет</option>
            <option value="12">12 лет</option>
            <option value="16">16 лет</option>
            <option value="18">18 лет</option>
          </select>
        </label>
        <button className="btn alt" onClick={reset}>Сбросить</button>
      </div>

      {error && <p className="err">{error}</p>}
      {!data && !error && <p className="notice">Загрузка</p>}
      {data && data.items.length === 0 && <p className="notice">Ничего не найдено. Измените фильтры.</p>}

      {data && data.items.length > 0 && (
        <div className="list">
          {data.items.map(e => (
            <Link to={'/event/' + e.id} className="row" key={e.id}>
              <div className="thumb"><span className="age">{e.ageRating}+</span></div>
              <div className="rowbody">
                <h2>{e.title}</h2>
                <p className="meta">{e.genre}, {e.duration} мин</p>
                <div className="times">
                  {e.times.length === 0 && <span>Сеансов нет</span>}
                  {e.times.map(t => <span key={t}>{short(t)}</span>)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="pager">
          <button className="btn alt" disabled={page <= 1} onClick={() => setPage(page - 1)}>Назад</button>
          <span>{page} из {pages}</span>
          <button className="btn alt" disabled={page >= pages} onClick={() => setPage(page + 1)}>Вперёд</button>
        </div>
      )}
    </>
  )
}
