import { useState } from 'react'
import RoomDetail from './RoomDetail'
import { isBooked } from '../../data/rooms'

const TOP = 4
const luck = new Map() // angka acak per ruangan, urutannya tetap sampai halaman di-refresh
const luckOf = (id) => luck.get(id) ?? luck.set(id, Math.random()).get(id)

const formatDate = (date) => new Date(`${date}T00:00`)
  .toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })

// gambar placeholder, berbeda per kategori
const ART = {
  auditorium: 'M60 85q100-55 200 0M80 100q80-40 160 0M100 115q60-25 120 0M130 30h60v20h-60z',
  seminar: 'M90 30h140v45H90zM160 75v15M80 105h30M145 105h30M210 105h30',
  lab: 'M50 45h60v40H50zM130 45h60v40h-60zM210 45h60v40h-60zM70 100h20M150 100h20M230 100h20',
  rapat: 'M90 55h140q20 20 0 40H90q-20-20 0-40zM120 35v8M160 35v8M200 35v8M120 107v8M160 107v8M200 107v8',
  studio: 'M80 35h80v45h-30l-20 18V80H80zM180 60h60v35h-15v15l-18-15h-27z',
}
const DEFAULT_ART = 'M60 120V55l100-30 100 30v65M40 120h240M140 120V85h40v35'

function Photo({ room }) {
  if (room.photo) return <img src={room.photo} alt={room.name} className="h-32 w-full object-cover" />
  return (
    <svg viewBox="0 0 320 130" preserveAspectRatio="xMidYMid slice" className="h-32 w-full bg-sky"
      fill="none" stroke="#0052EB" strokeWidth="3" strokeLinejoin="round" aria-hidden="true">
      <path d={ART[room.category] ?? DEFAULT_ART} />
    </svg>
  )
}

export default function RoomGrid({ rooms, bookings, search, onBook, onReset }) {
  const [detail, setDetail] = useState(null)
  const [showAll, setShowAll] = useState(false)

  const count = (id) => bookings.filter((b) => b.roomId === id).length
  const sorted = [...rooms].sort((a, b) => count(b.id) - count(a.id) || luckOf(a.id) - luckOf(b.id))
  const visible = showAll ? sorted : sorted.slice(0, TOP)

  return (
    <section className="container-page py-10">
      <h2 className="text-2xl font-bold">{showAll ? 'Daftar Ruangan Kampus' : 'Hasil Pencarian'}</h2>
      <p className="mt-1 text-sm text-muted" aria-live="polite">
        {visible.length} dari {rooms.length} ruangan · {formatDate(search.date)} · <span className="font-mono">{search.start} - {search.end}</span> · {search.participants} peserta
      </p>

      {rooms.length === 0 ? (
        <div className="mt-6 rounded-xl border border-line bg-frost p-8 text-center">
          <p className="text-muted">Tidak ada ruangan yang cocok dengan filter ini.</p>
          <button className="btn btn-outline mt-4" onClick={onReset}>Reset Filter</button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((room) => {
            const booked = isBooked(bookings, room.id, search)
            return (
              <article key={room.id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-colors hover:border-cobalt">
                <Photo room={room} />
                <div className="flex flex-1 flex-col p-4">
                  <span className={`self-start rounded-full px-2.5 py-1 text-xs font-semibold ${booked ? 'bg-[#FEF3C7] text-[#B45309]' : 'bg-[#ECFDF5] text-[#047857]'}`}>
                    {booked ? 'Sudah Dipesan' : 'Tersedia'}
                  </span>
                  <h3 className="mt-3 font-semibold">{room.name}</h3>
                  <p className="mt-1 text-sm text-muted">{room.building}</p>
                  <p className="mt-2 font-mono text-sm tabular-nums">{room.id} · {room.capacity} Kursi</p>
                  <ul className="mb-4 mt-3 flex flex-wrap gap-1.5">
                    {room.facilities.map((f) => <li key={f} className="rounded bg-frost px-2 py-1 text-xs text-muted">{f}</li>)}
                  </ul>
                  <div className="mt-auto grid grid-cols-[auto_1fr] gap-2">
                    <button className="btn btn-outline" onClick={() => setDetail(room)}>Detail</button>
                    <button className={`btn ${booked ? 'btn-outline' : 'btn-primary'}`} onClick={() => onBook(room)}>
                      {booked ? 'Jam Lain →' : 'Booking →'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {rooms.length > TOP && (
        <div className="mt-8 text-center">
          <button className="btn text-cobalt hover:bg-frost" onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Tampilkan Lebih Sedikit ↑' : 'Lihat Ruangan Lainnya →'}
          </button>
        </div>
      )}

      {detail && (
        <RoomDetail room={detail} initialDate={search.date} bookings={bookings}
          onClose={() => setDetail(null)}
          onBook={() => { setDetail(null); onBook(detail) }} />
      )}
    </section>
  )
}