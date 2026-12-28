import { useState } from 'react'
import { toDate, today } from '../../data/rooms'

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const format = (date, options) => date.toLocaleDateString('id-ID', options)

export default function Calendar({ value, onChange }) {
  const [month, setMonth] = useState(() => new Date(`${value || today()}T00:00`))
  const year = month.getFullYear()
  const index = month.getMonth()
  const total = new Date(year, index + 1, 0).getDate()
  const offset = (new Date(year, index, 1).getDay() + 6) % 7 // Senin di kolom pertama
  const move = (step) => setMonth(new Date(year, index + step, 1))
  const nav = 'grid size-10 place-items-center rounded-lg border border-line hover:border-cobalt hover:text-cobalt disabled:opacity-30'

  return (
    <div className="mt-1 rounded-xl border border-line bg-white p-3">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Bulan sebelumnya" className={nav}
          disabled={toDate(new Date(year, index, 0)) < today()} onClick={() => move(-1)}>‹</button>
        <p className="font-display font-semibold text-ink" aria-live="polite">
          {format(month, { month: 'long', year: 'numeric' })}
        </p>
        <button type="button" aria-label="Bulan berikutnya" className={nav} onClick={() => move(1)}>›</button>
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1 text-center">
        {DAYS.map((d) => <span key={d} className="py-1 text-xs font-medium text-muted">{d}</span>)}
        {Array.from({ length: total }, (_, i) => {
          const date = new Date(year, index, i + 1)
          const iso = toDate(date)
          const selected = iso === value
          return (
            <button key={iso} type="button" disabled={iso < today()} onClick={() => onChange(iso)}
              aria-pressed={selected} aria-label={format(date, { dateStyle: 'full' })}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className={`h-10 rounded-lg font-mono text-sm transition-colors disabled:cursor-not-allowed disabled:text-slate-300 ${
                selected ? 'bg-cobalt text-white'
                  : iso === today() ? 'border border-cobalt text-cobalt enabled:hover:bg-sky'
                  : 'text-ink enabled:hover:bg-sky'}`}>
              {i + 1}
            </button>
          )
        })}
      </div>

      {value && (
        <p className="mt-2 rounded-lg bg-frost py-2 text-center text-sm text-ink">
          {format(new Date(`${value}T00:00`), { dateStyle: 'full' })}
        </p>
      )}
    </div>
  )
}