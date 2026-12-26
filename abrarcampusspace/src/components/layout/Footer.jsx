import Icon from '../ui/Icon'

const GUARANTEES = [
  ['Konfirmasi Otomatis', 'Status booking langsung terbit.'],
  ['Bebas Bentrok Jadwal', 'Slot terisi tidak bisa dipesan ulang.'],
  ['Validasi Kapasitas', 'Jumlah peserta dicek sesuai kursi.'],
  ['Pembatalan Fleksibel', 'Batalkan lewat Reservasi Saya.'],
]
const STEPS = ['Pilih tanggal, jam, dan jumlah peserta.', 'Klik Booking pada ruangan yang tersedia.', 'Isi tujuan kegiatan lalu konfirmasi.']
const RULES = ['Gunakan ruangan sesuai jadwal.', 'Jaga kebersihan dan fasilitas.', 'Batalkan jika kegiatan tidak jadi.']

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

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-2">
        {[['cara', 'Cara Booking', STEPS], ['tata-tertib', 'Tata Tertib', RULES]].map(([id, title, items]) => (
          <section key={id} id={id}>
            <h2 className="text-xl font-bold">{title}</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted">
              {items.map((item) => <li key={item}>{item}</li>)}
            </ol>
          </section>
        ))}
      </div>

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