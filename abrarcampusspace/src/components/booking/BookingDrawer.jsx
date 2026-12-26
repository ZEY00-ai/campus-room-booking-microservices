import { useState } from 'react'
import Modal from '../ui/Modal'
import Icon from '../ui/Icon'
import { isBooked } from '../../data/rooms'

export default function BookingDrawer({ room, search, bookings, onConfirm, onClose, onViewBookings }) {
  const [participants, setParticipants] = useState(search.participants)
  const [purpose, setPurpose] = useState('')
  const [phone, setPhone] = useState('')
  const [done, setDone] = useState(false)

  const over = Number(participants) > room.capacity
  const conflict = !done && isBooked(bookings, room.id, search)

  const submit = (e) => {
    e.preventDefault()
    if (over || conflict || !purpose.trim()) return
    onConfirm({ roomId: room.id, participants: Number(participants), purpose: purpose.trim(), phone })
    setDone(true)
  }

  return (
    <Modal title={done ? 'Booking Berhasil' : 'Ajukan Booking'} onClose={onClose}>
      <div className="rounded-xl bg-frost p-4">
        <p className="font-display font-semibold">{room.name}</p>
        <p className="mt-1 font-mono text-sm">{room.id} · {room.capacity} Kursi</p>
        <p className="font-mono text-sm">{search.date} · {search.start} - {search.end}</p>
      </div>

      {done ? (
        <div className="mt-6 text-center" role="status">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#ECFDF5] text-[#059669]">
            <Icon name="check" className="size-8" />
          </span>
          <p className="mt-3 font-mono font-medium">CONFIRMED</p>
          <button className="btn btn-primary mt-5 w-full" onClick={onViewBookings}>Lihat Reservasi Saya</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-4">
          <label className="label">Jumlah Peserta
            <input type="number" required min="1" max={room.capacity} className="field font-mono"
              aria-invalid={over} value={participants} onChange={(e) => setParticipants(e.target.value)} />
          </label>
          {over && <p role="alert" className="text-sm text-red-700">Melebihi kapasitas maksimal {room.capacity} kursi.</p>}
          <label className="label">Tujuan Peminjaman / Nama Kegiatan
            <textarea required rows="3" maxLength="200" className="field" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
          </label>
          <label className="label">No. HP Penanggung Jawab (opsional)
            <input type="tel" pattern="[0-9+ ]{9,16}" title="9–16 digit" className="field font-mono" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          {conflict && <p role="alert" className="text-sm text-red-700">Jadwal ini sudah dipesan.</p>}
          <button className="btn btn-primary w-full" disabled={over || conflict}>Konfirmasi Booking Sekarang →</button>
        </form>
      )}
    </Modal>
  )
}