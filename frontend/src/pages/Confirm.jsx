import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../api'
import { full } from '../format'

export default function Confirm() {
  const { code } = useParams()
  const [b, setB] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/bookings/' + code).then(setB).catch(x => setError(x.message))
  }, [code])

  if (error) return <p className="err">{error}</p>
  if (!b) return <p className="notice">Загрузка</p>

  return (
    <>
      <h1>{b.cancelled ? 'Бронь отменена' : 'Бронь оформлена'}</h1>

      <div className="pass">
        <div className="main">
          {b.cancelled && <span className="stamp">Отменена</span>}
          <h2>{b.event}</h2>
          <dl>
            <dt>Сеанс</dt><dd>{full(b.startsAt)}</dd>
            <dt>Площадка</dt><dd>{b.hall}, {b.address}</dd>
            <dt>Места</dt><dd>{b.places}</dd>
            <dt>Сумма</dt><dd>{b.total} ₽</dd>
            <dt>Гость</dt><dd>{b.name}, {b.phone}</dd>
            <dt>Оформлена</dt><dd>{full(b.createdAt)}</dd>
          </dl>
        </div>
        <div className="stub">
          <div className="qr">
            <QRCodeSVG value={window.location.origin + '/booking/' + b.code} size={144} />
          </div>
          <span className="code">{b.code}</span>
        </div>
      </div>

      <Link to="/" className="btn alt">В афишу</Link>
    </>
  )
}
