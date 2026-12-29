import { useState } from 'react'
import RoomDetail from './RoomDetail'
import { isBooked } from '../../data/rooms'

// Placeholder arsitektural; isi room.photo untuk memakai foto asli
function Photo({ room }) {
  if (room.photo) return <img src={room.photo} alt={room.name} className="h-40 w-full object-cover" />
  return (
    <svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" className="h-40 w-full bg-sky" aria-hidden="true">
      <path d="M40 160V60l120-35 120 35v100z" fill="#F4F8FF" />
      {[70, 115, 160, 205, 250].map((x) => <rect key={x} x={x - 12} y="75" width="24" height="60" fill="#0052EB" opacity="0.35" />)}
      <path d="M20 145h280" stroke="#040F2D" strokeWidth="4" />
    </svg>
  )
}

export default function RoomGrid({ rooms, bookings, search, onBook, onReset }) {
  const [detail, setDetail] = useState(null)

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <h2 className="text-2xl font-bold">Daftar Ruangan Kampus</h2>
      <p className="mt-1 text-sm text-muted" aria-live="polite">
        {rooms.length} ruangan · <span className="font-mono">{search.date} · {search.start} - {search.end} · {search.participants} peserta</span>
      </p>

      {rooms.length === 0 ? (
        <div className="mt-6 rounded-xl border border-line bg-frost p-8 text-center">
          <p className="text-muted">Tidak ada ruangan yang cocok dengan filter ini.</p>
          <button className="btn btn-outline mt-4" onClick={onReset}>Reset Filter</button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rooms.map((room) => {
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
                    <button className="btn btn-primary" onClick={() => onBook(room)}>
                      {booked ? 'Pilih Jam Lain →' : 'Booking →'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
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