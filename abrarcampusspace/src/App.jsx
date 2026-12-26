import { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import CategoryStrip from './components/CategoryStrip'
import RoomGrid from './components/RoomGrid'
import LoginModal from './components/LoginModal'
import BookingDrawer from './components/BookingDrawer'
import MyBookings from './components/MyBookings'
import Footer from './components/Footer'
import { ROOMS, seedBookings, tomorrow } from './data/rooms'

const DEMO_USER = { name: 'Abrar', email: 'abrar@kampus.ac.id' }
const defaultSearch = () => ({ building: '', date: tomorrow(), start: '08:00', end: '10:30', participants: 1 })

export default function App() {
  const [user, setUser] = useState(null)
  const [search, setSearch] = useState(defaultSearch)
  const [resetKey, setResetKey] = useState(0)
  const [category, setCategory] = useState('all')
  const [bookings, setBookings] = useState(seedBookings)
  const [modal, setModal] = useState(null) // 'login' | 'register' | 'booking' | 'mine'
  const [room, setRoom] = useState(null)

  const isLoggedIn = Boolean(user)
  const close = () => { setModal(null); setRoom(null) }

  const rooms = ROOMS.filter((r) =>
    (category === 'all' || r.category === category) &&
    (!search.building || r.building === search.building) &&
    r.capacity >= search.participants)

  const book = (selected) => {
    setRoom(selected)
    setModal(isLoggedIn ? 'booking' : 'login')
  }

  const login = (data) => {
    setUser(data)
    setModal(room ? 'booking' : null) // lanjut ke booking yang tertunda
  }

  const confirm = (data) => setBookings((list) => [...list, {
    ...data, id: crypto.randomUUID(), owner: user.email, status: 'CONFIRMED',
    date: search.date, start: search.start, end: search.end,
  }])

  const reset = () => {
    setSearch(defaultSearch())
    setCategory('all')
    setResetKey((k) => k + 1)
  }

  return (
    <div id="top">
      <Navbar user={user}
        onLogin={() => setModal('login')}
        onRegister={() => setModal('register')}
        onLogout={() => { setUser(null); close() }}
        onMyBookings={() => setModal('mine')} />

      <main>
        <Hero key={resetKey} initial={search} onSearch={setSearch} />
        <CategoryStrip active={category} onChange={setCategory} />
        <RoomGrid rooms={rooms} bookings={bookings} search={search} onBook={book} onReset={reset} />
      </main>
      <Footer />

      {(modal === 'login' || modal === 'register') && (
        <LoginModal mode={modal} onClose={close} onSubmit={login} />
      )}
      {modal === 'booking' && room && (
        <BookingDrawer room={room} search={search} bookings={bookings} onConfirm={confirm} onClose={close}
          onViewBookings={() => { setRoom(null); setModal('mine') }} />
      )}
      {modal === 'mine' && user && (
        <MyBookings bookings={bookings.filter((b) => b.owner === user.email)} onClose={close}
          onCancel={(id) => setBookings((list) => list.filter((b) => b.id !== id))} />
      )}

      {/* Tombol simulasi: hapus di produksi */}
      <button onClick={() => { setUser(isLoggedIn ? null : DEMO_USER); close() }}
        className="btn btn-outline fixed bottom-3 left-3 z-20 font-mono text-xs shadow-lg">
        Demo: {isLoggedIn ? 'Logged-In' : 'Guest'}
      </button>
    </div>
  )
}