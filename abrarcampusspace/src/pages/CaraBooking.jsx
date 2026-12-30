import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'

const STEPS = [
  ['Atur Jadwal', 'Pilih tanggal, jam, dan jumlah peserta.'],
  ['Pilih Ruangan', 'Klik Booking pada ruangan yang tersedia.'],
  ['Masuk Akun', 'Masuk atau daftar akun.'],
  ['Konfirmasi', 'Isi tujuan kegiatan lalu konfirmasi.'],
]

export default function CaraBooking({ user }) {
  return (
    <>
      <PageHeader compact eyebrow="PANDUAN" title="Cara Booking" text="Empat langkah untuk memesan ruangan kampus." />

      <div className="container-page pt-10">
        <ol className="lg:grid lg:grid-cols-4 lg:gap-6">
          {STEPS.map(([title, text], i) => (
            <li key={title} style={{ animationDelay: `${0.15 + i * 0.1}s` }}
              className="rise relative flex gap-4 pb-8 last:pb-0 lg:flex-col lg:pb-0">
              {i < STEPS.length - 1 && (
                <span aria-hidden="true"
                  className="absolute bottom-0 left-5 top-10 w-px bg-line lg:-right-6 lg:bottom-auto lg:left-10 lg:top-5 lg:h-px lg:w-auto" />
              )}
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-cobalt font-mono text-sm text-cobalt">
                0{i + 1}
              </span>
              <div>
                <h2 className="font-semibold">{title}</h2>
                <p className="mt-1 text-sm text-muted">{text}</p>
                {i === 2 && user && (
                  <p className="mt-2 inline-block rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#047857]">✓ Sudah masuk</p>
                )}
              </div>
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