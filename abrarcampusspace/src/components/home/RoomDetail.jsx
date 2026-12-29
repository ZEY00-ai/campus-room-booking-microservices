import { useState } from 'react'
import Modal from '../ui/Modal'
import Calendar from '../ui/Calendar'

export default function RoomDetail({ room, initialDate, bookings, onBook, onClose }) {
  const [date, setDate] = useState(initialDate)
  const used = bookings
    .filter((b) => b.roomId === room.id && b.date === date)
    .sort((a, b) => a.start.localeCompare(b.start))

  return (
    <Modal variant="center" title={room.name} onClose={onClose}>
      <div className="rounded-xl bg-frost p-4 text-sm">
        <p className="font-mono">{room.id} · {room.capacity} Kursi</p>
        <p className="text-muted">{room.building} Lt. {room.floor}</p>
        {room.description && <p className="mt-2">{room.description}</p>}
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {room.facilities.map((f) => <li key={f} className="rounded bg-white px-2 py-1 text-xs text-muted">{f}</li>)}
        </ul>
      </div>

      <p className="label mt-4">Pilih Tanggal</p>
      <Calendar value={date} onChange={setDate} />

      <h3 className="mt-4 font-semibold">Jam Terpakai</h3>
      {used.length === 0 ? (
        <p className="mt-2 rounded-lg bg-[#ECFDF5] p-3 text-sm text-[#047857]">Belum ada yang memesan di tanggal ini.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {used.map((b) => (
            <li key={`${b.start}-${b.end}`} className="flex items-center justify-between rounded-lg bg-[#FEF3C7] px-3 py-2">
              <span className="font-mono">{b.start} - {b.end}</span>
              <span className="text-xs font-semibold text-[#B45309]">Sudah Dipesan</span>
            </li>
          ))}
        </ul>
      )}

      <button className="btn btn-primary mt-5 w-full" onClick={onBook}>Booking Ruangan →</button>
    </Modal>
  )
}