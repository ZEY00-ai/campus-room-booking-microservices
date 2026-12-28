import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/ui/Icon'
import MasterRuangan from './MasterRuangan'
import KategoriGedung from './KategoriGedung'
import MonitorJadwal from './MonitorJadwal'
import PengaturanAkun from './PengaturanAkun'
import AkunMahasiswa from './AkunMahasiswa'

const TABS = [['rooms', 'Master Data Ruangan'], ['master', 'Kategori & Gedung'], ['schedule', 'Monitor Jadwal Kampus']]
const ACCOUNT = [['account', 'Pengaturan Akun'], ['students', 'Akun Mahasiswa']]
const item = 'block min-h-11 w-full px-4 text-left text-sm hover:bg-frost'

export default function Admin({ user, rooms, categories, buildings, bookings, onCancel, onSaveRoom, onDeleteRoom, onSaveMaster, onDeleteMaster, onLogout }) {
  const [tab, setTab] = useState('rooms')
  const [menu, setMenu] = useState(null) // 'nav' | 'account'
  const [popup, setPopup] = useState(null) // 'account' | 'students'

  const go = (id) => {
    setTab(id)
    setMenu(null)
  }
  const toggle = (name) => setMenu(menu === name ? null : name)

  const links = (
    <>
      {TABS.map(([id, label]) => (
        <button key={id} onClick={() => go(id)} aria-current={tab === id ? 'page' : undefined}
          className={`min-h-11 border-b-2 text-left ${tab === id ? 'border-cobalt text-white' : 'border-transparent text-sky'}`}>
          {label}
        </button>
      ))}
      <Link to="/" className="flex min-h-11 items-center text-sky hover:text-white">Lihat Halaman Publik ↗</Link>
    </>
  )

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <header className="sticky top-0 z-30 bg-navy text-white" onKeyDown={(e) => e.key === 'Escape' && setMenu(null)}>
        {menu && <div className="fixed inset-0" onClick={() => setMenu(null)} />}

        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <button className="btn btn-ghost size-11 px-0 xl:hidden" onClick={() => toggle('nav')}
              aria-expanded={menu === 'nav'} aria-label="Menu">
              <Icon name={menu === 'nav' ? 'close' : 'menu'} />
            </button>
            <span className="font-display font-semibold">AbrarCampusSpace</span>
            <span className="hidden rounded bg-sky px-2 py-1 font-mono text-xs text-navy sm:inline">ADMIN CONSOLE</span>
          </div>

          <nav aria-label="Navigasi admin" className="hidden items-center gap-5 text-sm font-semibold xl:flex">{links}</nav>

          <div className="relative">
            <button onClick={() => toggle('account')} aria-expanded={menu === 'account'} aria-label={`Menu akun ${user.name}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 pl-1.5 pr-4 text-sm text-white hover:bg-white/20">
              <span className="grid size-8 place-items-center rounded-full bg-sky font-semibold text-navy">
                {user.name[0].toUpperCase()}
              </span>
              <span className="max-w-32 truncate">{user.name}</span>
            </button>
            {menu === 'account' && (
              <div className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-xl border border-line bg-white py-1 text-ink shadow-xl">
                <div className="border-b border-line px-4 py-3">
                  <p className="font-display font-semibold">{user.name}</p>
                  <p className="truncate font-mono text-xs text-muted">{user.email}</p>
                </div>
                {ACCOUNT.map(([id, label]) => (
                  <button key={id} className={item} onClick={() => { setMenu(null); setPopup(id) }}>{label}</button>
                ))}
                <button className={`${item} border-t border-line font-semibold text-rose-700`} onClick={onLogout}>Keluar</button>
              </div>
            )}
          </div>
        </div>

        {menu === 'nav' && (
          <nav aria-label="Navigasi admin" className="relative flex flex-col border-t border-white/10 px-4 pb-3 text-sm font-semibold xl:hidden">
            {links}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8">
        {tab === 'rooms' && (
          <MasterRuangan rooms={rooms} categories={categories} buildings={buildings} bookings={bookings}
            onSaveRoom={onSaveRoom} onDeleteRoom={onDeleteRoom} />
        )}
        {tab === 'master' && (
          <KategoriGedung categories={categories} buildings={buildings} onSave={onSaveMaster} onDelete={onDeleteMaster} />
        )}
        {tab === 'schedule' && <MonitorJadwal rooms={rooms} bookings={bookings} onCancel={onCancel} />}
      </main>

      <footer className="bg-navy px-4 py-5 text-center text-xs text-sky">
        © {new Date().getFullYear()} AbrarCampusSpace • Panel Administrasi Sarana & Prasarana Kampus
      </footer>
      {popup === 'account' && <PengaturanAkun user={user} onClose={() => setPopup(null)} />}
      {popup === 'students' && <AkunMahasiswa onClose={() => setPopup(null)} />}
    </div>
  )
}