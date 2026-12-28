import PageHeader from '../components/ui/PageHeader'
import Icon from '../components/ui/Icon'

const RULES = [
  ['Tepat Waktu', 'Gunakan ruangan sesuai jadwal.'],
  ['Jaga Fasilitas', 'Jaga kebersihan dan fasilitas.'],
  ['Sesuai Kapasitas', 'Jumlah peserta tidak melebihi kapasitas.'],
  ['Batalkan Bila Batal', 'Batalkan reservasi jika kegiatan tidak jadi.'],
]

export default function TataTertib() {
  return (
    <>
      <PageHeader eyebrow="KETENTUAN" title="Tata Tertib" text="Aturan pemakaian ruangan agar nyaman untuk semua." />
      <ul className="mx-auto -mt-12 grid max-w-5xl gap-4 px-4 pb-16 md:grid-cols-2">
        {RULES.map(([title, text], i) => (
          <li key={title} style={{ animationDelay: `${0.15 + i * 0.1}s` }}
            className="rise flex gap-4 rounded-xl border border-line bg-white p-5 shadow-lg">
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-sky text-cobalt"><Icon name="check" /></span>
            <div>
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}