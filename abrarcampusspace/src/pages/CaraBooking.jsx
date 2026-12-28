import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'

const STEPS = [
  ['Atur Jadwal', 'Pilih tanggal, jam, dan jumlah peserta.'],
  ['Pilih Ruangan', 'Klik Booking pada ruangan yang tersedia.'],
  ['Masuk Akun', 'Masuk atau daftar akun.'],
  ['Konfirmasi', 'Isi tujuan kegiatan lalu konfirmasi.'],
]

export default function CaraBooking() {
  return (
    <>
      <PageHeader eyebrow="PANDUAN" title="Cara Booking" text="Empat langkah untuk memesan ruangan kampus." />
      <div className="mx-auto -mt-12 max-w-5xl px-4 pb-16">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], i) => (
            <li key={title} style={{ animationDelay: `${0.15 + i * 0.1}s` }}
              className="rise rounded-xl border border-line bg-white p-5 shadow-lg">
              <span className="font-mono text-3xl text-cobalt">0{i + 1}</span>
              <h2 className="mt-4 font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 text-center">
          <Link to="/" className="btn btn-primary">Cari Ruangan →</Link>
        </div>
      </div>
    </>
  )
}