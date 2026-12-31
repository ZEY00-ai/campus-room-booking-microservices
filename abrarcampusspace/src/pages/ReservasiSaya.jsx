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

      <div className="container-page -mt-12 min-h-[50vh] pb-16">
        {bookings.length === 0 ? (
          <div className="rounded-xl border border-line bg-white p-8 text-center shadow-lg">
            <p className="text-muted">Belum ada reservasi.</p>
            <Link to="/" className="btn btn-primary mt-4">Cari Ruangan →</Link>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {bookings.map((b) => {
              const removed = b.status === 'CANCELLED'
              return (
                <li key={b.id} className={`rounded-xl border bg-white p-5 shadow-lg ${removed ? 'border-rose-200' : 'border-line'}`}>
                  <div className="flex justify-between gap-3">
                    <h2 className="font-semibold">{roomName(b.roomId)}</h2>
                    <span className={`self-start rounded-full px-2 py-1 font-mono text-xs ${removed ? 'bg-rose-50 text-rose-700' : 'bg-[#ECFDF5] text-[#047857]'}`}>
                      {removed ? 'DIHAPUS ADMIN' : b.status}
                    </span>
                  </div>
                  <p className={`mt-2 font-mono text-sm ${removed ? 'text-muted line-through' : ''}`}>{b.date} · {b.start} - {b.end}</p>
                  <p className="mt-1 break-words text-sm text-muted">{b.purpose} · {b.participants} peserta</p>
                  {removed ? (
                    <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                      Reservasi telah dihapus admin. Silakan hubungi admin kampus.
                    </p>
                  ) : (
                    <button className="btn btn-outline mt-4" onClick={() => setPending(b)}>Batalkan</button>
                  )}
                </li>
              )
            })}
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