import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import ConfirmDialog from '../components/ui/ConfirmDialog'

export default function ReservasiSaya({ rooms, bookings, onCancel }) {
  const [pending, setPending] = useState(null)
  const roomName = (id) => rooms.find((r) => r.id === id)?.name ?? id

  return (
    <>
      <PageHeader eyebrow="AKUN SAYA" title="Reservasi Saya" text="Daftar ruangan yang sudah Anda pesan." />

      <div className="mx-auto -mt-12 min-h-[50vh] max-w-5xl px-4 pb-16">
        {bookings.length === 0 ? (
          <div className="rounded-xl border border-line bg-white p-8 text-center shadow-lg">
            <p className="text-muted">Belum ada reservasi.</p>
            <Link to="/" className="btn btn-primary mt-4">Cari Ruangan →</Link>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {bookings.map((b) => (
              <li key={b.id} className="rounded-xl border border-line bg-white p-5 shadow-lg">
                <div className="flex justify-between gap-3">
                  <h2 className="font-semibold">{roomName(b.roomId)}</h2>
                  <span className="self-start rounded-full bg-[#ECFDF5] px-2 py-1 font-mono text-xs text-[#047857]">{b.status}</span>
                </div>
                <p className="mt-2 font-mono text-sm">{b.date} · {b.start} - {b.end}</p>
                <p className="mt-1 break-words text-sm text-muted">{b.purpose} · {b.participants} peserta</p>
                <button className="btn btn-outline mt-4" onClick={() => setPending(b)}>Batalkan</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {pending && (
        <ConfirmDialog title="Batalkan Reservasi" confirmLabel="Ya, Batalkan"
          message={`Reservasi ${roomName(pending.roomId)} pada ${pending.date}, ${pending.start} - ${pending.end} akan dibatalkan.`}
          onConfirm={() => onCancel(pending.id)} onClose={() => setPending(null)} />
      )}
    </>
  )
}