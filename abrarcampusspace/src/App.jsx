import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Hero from './components/home/Hero'
import CategoryStrip from './components/home/CategoryStrip'
import RoomGrid from './components/home/RoomGrid'
import LoginModal from './components/auth/LoginModal'
import BookingDrawer from './components/booking/BookingDrawer'
import MyBookings from './components/booking/MyBookings'
import { ROOMS, seedBookings, tomorrow } from './data/rooms'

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
    </div>
  )
}