import { NavLink, useNavigate } from 'react-router-dom'

export default function AdminBar() {
  const nav = useNavigate()

  function out() {
    localStorage.removeItem('token')
    nav('/admin')
  }

  return (
    <div className="adminbar">
      <NavLink to="/admin/events">Мероприятия</NavLink>
      <NavLink to="/admin/bookings">Бронирования</NavLink>
      <button className="link" onClick={out}>Выйти</button>
    </div>
  )
}
