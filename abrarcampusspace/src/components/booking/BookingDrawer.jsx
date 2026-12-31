import { useEffect, useState } from 'react'
import Modal from '../ui/Modal'
import Icon from '../ui/Icon'
import Calendar from '../ui/Calendar'
import { isBooked } from '../../data/rooms'
import { getUser } from '../../api/auth'

const drafts = new Map() // isian yang belum dikirim, per akun dan ruangan

// pilihan jam 24 jam, kelipatan 30 menit
const TIMES = Array.from({ length: 48 }, (_, i) =>
  `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
const formatDate = (date) => new Date(`${date}T00:00`)
  .toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
const formatDuration = (total) =>
  [total >= 60 && `${Math.floor(total / 60)} Jam`, total % 60 && `${total % 60} Menit`].filter(Boolean).join(' ')

function scheduleError({ date, start, end }) {
  const duration = minutes(end) - minutes(start)
  if (duration <= 0) return 'Jam selesai harus setelah jam mulai.'
  if (duration > 8 * 60) return 'Durasi maksimal 8 jam.'
  if (new Date(`${date}T${start}+07:00`) <= new Date()) return 'Waktu yang dipilih sudah lewat.'
  return ''
}

export default function BookingDrawer({ room, search, bookings, onConfirm, onClose, onViewBookings }) {
  const key = `${getUser()?.email}:${room.id}`
  const minimum = Math.ceil((room.capacity * 4) / 5) // 80% kapasitas
  const [form, setForm] = useState(() => drafts.get(key) ?? {
    date: search.date, start: search.start, end: search.end,
    participants: Math.max(search.participants, minimum), purpose: '', phone: '',
  })
  const [showCalendar, setShowCalendar] = useState(false)
  const [done, setDone] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const update = (field, value) => {
    setError('')
    setForm((f) => ({ ...f, [field]: value }))
  }
  const set = (field) => (e) => update(field, e.target.value)

  const used = bookings
    .filter((b) => b.roomId === room.id && b.date === form.date)
    .sort((a, b) => a.start.localeCompare(b.start))
  const duration = minutes(form.end) - minutes(form.start)
  const under = Number(form.participants) < minimum
  const over = Number(form.participants) > room.capacity
  const invalidPeople = under || over
  const invalidTime = !done && !saving ? scheduleError(form) : ''
  const conflict = !done && !saving && !invalidTime && isBooked(bookings, room.id, form)

  useEffect(() => {
    if (!done) drafts.set(key, form)
  }, [key, form, done])

  const submit = async (e) => {
    e.preventDefault()
    if (invalidPeople || invalidTime || conflict || !form.purpose.trim()) return
    setSaving(true)
    setError('')
    try {
      await onConfirm({
        ...form,
        roomId: room.dbId,
        participants: Number(form.participants),
        purpose: form.purpose.trim(),
        phone: form.phone ? `+62${form.phone}` : undefined,
      })
      drafts.delete(key)
      setDone(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal variant="center" title={done ? 'Booking Berhasil' : 'Ajukan Booking'} onClose={onClose}>
      <div className="rounded-xl bg-frost p-4">
        <p className="font-display font-semibold">{room.name}</p>
        <p className="mt-1 font-mono text-sm">{room.id} · {room.capacity} Kursi</p>
        {done && <p className="font-mono text-sm">{formatDate(form.date)} · {form.start} - {form.end}</p>}
      </div>

      {done ? (
        <div className="mt-6 text-center" role="status">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#ECFDF5] text-[#047857]">
            <Icon name="check" className="size-8" />
          </span>
          <p className="mt-3 font-mono font-medium">CONFIRMED</p>
          <button className="btn btn-primary mt-5 w-full" onClick={onViewBookings}>Lihat Reservasi Saya</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <p className="label">Tanggal</p>
            <button type="button" className="field flex items-center justify-between font-mono"
              aria-expanded={showCalendar} onClick={() => setShowCalendar(!showCalendar)}>
              {formatDate(form.date)}
              <Icon name="calendar" className="size-5 text-cobalt" />
            </button>
            {showCalendar && (
              <Calendar value={form.date} onChange={(date) => { update('date', date); setShowCalendar(false) }} />
            )}
            <p className={`mt-2 rounded-lg px-3 py-2 text-sm ${used.length ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#ECFDF5] text-[#047857]'}`}>
              {used.length
                ? <>Jadwal terisi tanggal ini: <span className="font-mono">{used.map((b) => `${b.start} – ${b.end}`).join(', ')}</span></>
                : 'Belum ada jadwal terisi tanggal ini.'}
            </p>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-3">
              {[['start', 'Jam Mulai'], ['end', 'Jam Selesai']].map(([field, label]) => (
                <label key={field} className="label">{label}
                  <select className="field font-mono" value={form[field]} onChange={set(field)}>
                    {TIMES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
              ))}
            </div>
            {duration > 0 && (
              <p className="mt-2 inline-block rounded-full bg-sky px-3 py-1 text-xs font-semibold text-navy" aria-live="polite">
                Durasi: {formatDuration(duration)}
              </p>
            )}
            {invalidTime && <p role="alert" className="mt-2 text-sm text-red-700">{invalidTime}</p>}
            {conflict && <p role="alert" className="mt-2 text-sm text-red-700">Jadwal ini sudah dipesan.</p>}
          </div>

          <div>
            <label className="label">Jumlah Peserta (Min. {minimum}, Maks. {room.capacity})
              <input type="number" required min={minimum} max={room.capacity} className="field font-mono"
                aria-invalid={invalidPeople} value={form.participants} onChange={set('participants')} />
            </label>
            {under && <p role="alert" className="mt-1 text-sm text-red-700">Minimal {minimum} peserta untuk ruangan ini.</p>}
            {over && <p role="alert" className="mt-1 text-sm text-red-700">Melebihi kapasitas ruangan.</p>}
          </div>

          <label className="label">Tujuan Peminjaman / Nama Kegiatan
            <textarea required rows="3" maxLength="255" className="field" value={form.purpose} onChange={set('purpose')} />
          </label>

          <div>
            <label htmlFor="phone" className="label">No. HP Penanggung Jawab (Opsional)</label>
            <div className="flex items-center gap-2">
              <span className="mt-1 flex min-h-11 items-center rounded-lg border border-line bg-frost px-3 font-mono">+62</span>
              <input id="phone" type="tel" inputMode="numeric" autoComplete="tel-national"
                pattern="8[1-9][0-9]{7,10}" title="Diawali 8, total 9–12 digit" placeholder="81234567890"
                className="field font-mono" value={form.phone}
                onChange={(e) => update('phone', e.target.value.replace(/\D/g, '').replace(/^(62|0)+/, '').slice(0, 12))} />
            </div>
          </div>

          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

          <div>
            <p className="mb-2 text-center text-xs text-muted">✓ Reservasi langsung terkonfirmasi otomatis jika jadwal tidak bentrok</p>
            <button className="btn btn-primary w-full" disabled={invalidPeople || !!invalidTime || conflict || saving}>
              {saving ? 'Memproses…' : 'Konfirmasi Booking Sekarang →'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}