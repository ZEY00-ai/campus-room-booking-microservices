import Icon from '../ui/Icon'

const GUARANTEES = [
  ['Konfirmasi Otomatis', 'Status booking langsung terbit.'],
  ['Bebas Bentrok Jadwal', 'Slot terisi tidak bisa dipesan ulang.'],
  ['Validasi Kapasitas', 'Jumlah peserta dicek sesuai kursi.'],
  ['Pembatalan Fleksibel', 'Batalkan lewat Reservasi Saya.'],
]

export default function Footer() {
  return (
    <>
      <section className="bg-frost px-4 py-10">
        <ul className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {GUARANTEES.map(([title, text]) => (
            <li key={title} className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-sky text-cobalt"><Icon name="check" /></span>
              <div>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <footer className="bg-navy px-4 pb-10 pt-10 text-sm text-sky">
        <div className="mx-auto max-w-7xl">
          <p className="font-display font-semibold text-white">AbrarCampusSpace</p>
          <p className="mt-1">Portal Reservasi Ruangan Kampus</p>
          <p className="mt-4 font-mono text-xs">© {new Date().getFullYear()} AbrarCampusSpace</p>
        </div>
      </footer>
    </>
  )
}