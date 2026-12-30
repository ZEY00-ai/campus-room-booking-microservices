import PageHeader from '../components/ui/PageHeader'
import Icon from '../components/ui/Icon'

const RULES = [
  ['users', 'Kapasitas Maksimal', 'Jumlah peserta kegiatan wajib sesuai atau tidak melebihi batas kursi ruangan yang dipesan.'],
  ['clock', 'Ketepatan Waktu', 'Penggunaan ruangan wajib dimulai dan diakhiri sesuai jadwal slot yang telah terkonfirmasi.'],
  ['sparkle', 'Kebersihan & Fasilitas', 'Peminjam wajib menjaga kebersihan ruangan dan mengembalikan peralatan (AC, proyektor, audio) dalam kondisi baik.'],
  ['cancel', 'Pembatalan Jadwal', 'Jika kegiatan batal dilaksanakan, peminjam wajib membatalkan reservasi melalui menu Reservasi Saya agar slot dapat digunakan pihak lain.'],
]

export default function TataTertib() {
  return (
    <>
      <PageHeader compact eyebrow="KETENTUAN & REGULASI" title="Tata Tertib Penggunaan Ruangan"
        text="Aturan dan ketentuan peminjaman fasilitas ruangan kampus di AbrarCampusSpace." />

      <div className="container-page py-10">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RULES.map(([icon, title, text], i) => (
            <li key={title} style={{ animationDelay: `${0.15 + i * 0.1}s` }}
              className="rise rounded-xl border border-line bg-white p-5">
              <span className="grid size-11 place-items-center rounded-lg bg-sky text-cobalt"><Icon name={icon} /></span>
              <h2 className="mt-4 font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ul>

        <aside className="mt-6 rounded-2xl border border-sky bg-frost p-6">
          <h2 className="text-lg font-semibold">Kendala & Tindakan Admin</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted">
            <li>Admin kampus dapat membatalkan reservasi yang tidak sesuai ketentuan.</li>
            <li>Jika ada kendala teknis di ruangan (AC, proyektor, atau audio), segera hubungi admin atau pengelola gedung.</li>
          </ul>
        </aside>
      </div>
    </>
  )
}