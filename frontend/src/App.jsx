import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Afisha from './pages/Afisha.jsx'
import EventPage from './pages/EventPage.jsx'
import SessionPage from './pages/SessionPage.jsx'
import Confirm from './pages/Confirm.jsx'
import Login from './pages/Login.jsx'
import AdminEvents from './pages/AdminEvents.jsx'
import AdminBookings from './pages/AdminBookings.jsx'

function Guard({ children }) {
  if (!localStorage.getItem('token')) return <Navigate to="/admin" replace />
  return children
}

export default function App() {
  const admin = useLocation().pathname.startsWith('/admin')

  return (
    <div className={admin ? 'app light' : 'app'}>
      <header className="top">
        <Link to="/" className="logo">Антракт</Link>
        <Link to="/admin" className="toplink">Администратор</Link>
      </header>
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Afisha />} />
          <Route path="/event/:id" element={<EventPage />} />
          <Route path="/session/:id" element={<SessionPage />} />
          <Route path="/booking/:code" element={<Confirm />} />
          <Route path="/admin" element={<Login />} />
          <Route path="/admin/events" element={<Guard><AdminEvents /></Guard>} />
          <Route path="/admin/bookings" element={<Guard><AdminBookings /></Guard>} />
          <Route path="*" element={<p className="notice">Страница не найдена.</p>} />
        </Routes>
      </main>
    </div>
  )
}
