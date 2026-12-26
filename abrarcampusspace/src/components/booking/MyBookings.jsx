import Modal from '../ui/Modal'
import { ROOMS } from '../../data/rooms'

export default function MyBookings({ bookings, onCancel, onClose }) {
  return (
    <Modal title="Reservasi Saya" onClose={onClose}>
      {bookings.length === 0 && <p className="text-muted">Belum ada reservasi.</p>}
      <ul className="space-y-3">
        {bookings.map((b) => (
          <li key={b.id} className="rounded-xl border border-line p-4">
            <div className="flex justify-between gap-3">
              <p className="font-display font-semibold">{ROOMS.find((r) => r.id === b.roomId).name}</p>
              <span className="self-start rounded-full bg-[#ECFDF5] px-2 py-1 font-mono text-xs text-[#059669]">{b.status}</span>
            </div>
            <p className="mt-1 font-mono text-sm">{b.date} · {b.start} - {b.end}</p>
            <p className="mt-1 break-words text-sm text-muted">{b.purpose} · {b.participants} peserta</p>
            <button className="btn btn-outline mt-3"
              onClick={() => window.confirm('Batalkan reservasi ini?') && onCancel(b.id)}>
              Batalkan
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}