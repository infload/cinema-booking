import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { full } from '../format'

const limit = 5

export default function SessionPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const [s, setS] = useState(null)
  const [chosen, setChosen] = useState([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [touched, setTouched] = useState({})
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  function load() {
    api('/sessions/' + id + '/seats').then(setS).catch(x => setError(x.message))
  }

  useEffect(load, [id])

  if (!s) return error ? <p className="err">{error}</p> : <p className="notice">Загрузка</p>

  const taken = new Set(s.taken.map(t => t.row + '-' + t.number))
  const atLimit = chosen.length >= limit

  const errs = {
    name: name.trim() ? '' : 'Введите имя',
    email: /^\S+@\S+\.\S+$/.test(email.trim()) ? '' : 'Введите email',
    phone: phone.replace(/\D/g, '').length >= 10 ? '' : 'Введите телефон'
  }

  function toggle(k) {
    if (taken.has(k)) return
    if (chosen.includes(k)) setChosen(chosen.filter(x => x !== k))
    else if (chosen.length < limit) setChosen([...chosen, k])
    setError('')
  }

  function blur(f) {
    setTouched({ ...touched, [f]: true })
  }

  async function send(e) {
    e.preventDefault()
    setTouched({ name: true, email: true, phone: true })
    if (errs.name || errs.email || errs.phone) return
    setSending(true)
    setError('')
    const seats = chosen.map(k => {
      const p = k.split('-')
      return { row: Number(p[0]), number: Number(p[1]) }
    })
    try {
      const b = await api('/bookings', 'POST', { sessionId: s.id, name, email, phone, seats })
      nav('/booking/' + b.code)
    } catch (err) {
      setError(err.message)
      if (err.status === 409) {
        setChosen([])
        load()
      }
    }
    setSending(false)
  }

  const rows = []
  for (let r = 1; r <= s.rows; r++) {
    const rowMid = r > s.rows * 0.25 && r <= s.rows * 0.75
    const cells = []
    for (let n = 1; n <= s.seatsInRow; n++) {
      const k = r + '-' + n
      const isTaken = taken.has(k)
      const isChosen = chosen.includes(k)
      let cls = 'seat'
      if (isTaken) cls += ' taken'
      else if (isChosen) cls += ' chosen'
      else if (atLimit) cls += ' locked'
      else if (rowMid && n > s.seatsInRow * 0.25 && n <= s.seatsInRow * 0.75) cls += ' mid'
      cells.push(
        <button
          type="button"
          key={k}
          className={cls}
          disabled={isTaken || (atLimit && !isChosen)}
          aria-pressed={isChosen}
          aria-label={'Ряд ' + r + ', место ' + n}
          onClick={() => toggle(k)}
        >
          {n}
        </button>
      )
    }
    rows.push(
      <div className="seatrow" key={r}>
        <span className="rownum">{r}</span>
        {cells}
      </div>
    )
  }

  const list = chosen.map(k => k.split('-').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const places = list.map(p => 'р' + p[0] + ' м' + p[1]).join(', ')

  return (
    <>
      <Link to={'/event/' + s.eventId} className="back">{s.event}</Link>
      <h1>{full(s.startsAt)}</h1>
      <p className="meta">{s.hall}, {s.address}. {s.price} ₽ за место.</p>

      <div className="panel">
        <div className="scroll">
          <div className="hall">
            <div className="screen">Экран</div>
            {rows}
          </div>
        </div>
        <div className="legend">
          <span><i className="lg"></i>Свободно</span>
          <span><i className="lg chosen"></i>Выбрано</span>
          <span><i className="lg taken"></i>Занято</span>
        </div>
      </div>

      <form id="book" className="panel form" onSubmit={send} noValidate>
        <h2>Контакты</h2>
        <label>
          Имя
          <input
            autoFocus
            autoComplete="name"
            value={name}
            onChange={e => setName(e.target.value)}
            onBlur={() => blur('name')}
          />
          <small className="fielderr">{touched.name && errs.name}</small>
        </label>
        <label>
          Email
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onBlur={() => blur('email')}
          />
          <small className="fielderr">{touched.email && errs.email}</small>
        </label>
        <label>
          Телефон
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            onBlur={() => blur('phone')}
          />
          <small className="fielderr">{touched.phone && errs.phone}</small>
        </label>
      </form>

      {error && <p className="err">{error}</p>}

      <div className="bar">
        <div className="barinfo">
          <b>Выбрано {chosen.length} из {limit}</b>
          <span>{places || 'Отметьте места на схеме'}</span>
        </div>
        <button className="btn" form="book" disabled={sending || chosen.length === 0}>
          {chosen.length > 0 ? 'Забронировать, ' + chosen.length * s.price + ' ₽' : 'Забронировать'}
        </button>
      </div>
    </>
  )
}
