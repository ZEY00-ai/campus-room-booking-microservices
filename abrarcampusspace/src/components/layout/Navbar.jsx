import { useState } from 'react'
import Icon from '../ui/Icon'

const LINKS = [['#cari', 'Cari Ruangan'], ['#cara', 'Cara Booking'], ['#tata-tertib', 'Tata Tertib']]

export default function Navbar({ user, onLogin, onRegister, onLogout, onMyBookings }) {
  const [open, setOpen] = useState(false)

  const actions = user ? (
    <>
      <button className="btn btn-primary" onClick={onMyBookings}>Reservasi Saya</button>
      <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 pl-1.5 pr-3 text-sm text-white">
        <span className="grid size-8 place-items-center rounded-full bg-sky font-semibold text-navy">
          {user.name[0].toUpperCase()}
        </span>
        <span className="max-w-32 truncate">{user.name}</span>
      </span>
      <button className="btn btn-ghost" onClick={onLogout}>Keluar</button>
    </>
  ) : (
    <>
      <button className="btn btn-ghost" onClick={onLogin}>Masuk</button>
      <button className="btn btn-primary" onClick={onRegister}>Daftar Akun</button>
    </>
  )

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-navy">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <a href="#top" className="flex items-center gap-2.5 text-white">
          <span className="grid size-9 place-items-center rounded-lg bg-cobalt font-display font-bold">A</span>
          <span className="font-display font-semibold">AbrarCampusSpace</span>
        </a>
        <nav className="hidden gap-6 text-sm text-sky lg:flex">
          {LINKS.map(([href, label]) => <a key={href} href={href} className="hover:text-white">{label}</a>)}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">{actions}</div>
        <button className="btn btn-ghost size-11 px-0 lg:hidden" onClick={() => setOpen(!open)}
          aria-expanded={open} aria-label="Menu">
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
      {open && (
        <div className="border-t border-white/10 px-4 pb-4 lg:hidden" onClick={() => setOpen(false)}>
          <nav className="flex flex-col text-sky">
            {LINKS.map(([href, label]) => <a key={href} href={href} className="py-3">{label}</a>)}
          </nav>
          <div className="flex flex-wrap gap-2">{actions}</div>
        </div>
      )}
    </header>
  )
}