import { Link } from 'react-router-dom'
import Icon from '../ui/Icon'

// ISI dengan kontak asli pengelola gedung, contoh: '+6281234567890' atau 'sarpras@kampusmu.ac.id'
const CONTACT = '+6283180402228'

const MENU = [['/', 'Cari Ruangan'], ['/cara-booking', 'Cara Booking'], ['/tata-tertib', 'Tata Tertib']]
const GUARANTEES = [
  ['bolt', 'Konfirmasi Otomatis', 'Status booking langsung terbit.'],
  ['calendar', 'Bebas Bentrok Jadwal', 'Slot terisi tidak bisa dipesan ulang.'],
  ['users', 'Validasi Kapasitas', 'Jumlah peserta dicek sesuai kursi.'],
  ['refresh', 'Pembatalan Fleksibel', 'Batalkan lewat Reservasi Saya.'],
]

export default function Footer({ showGuarantees = true }) {
  const contactHref = CONTACT.includes('@') ? `mailto:${CONTACT}` : `tel:${CONTACT}`

  return (
    <>
      {showGuarantees && (
        <section className="container-page py-10">
          <ul className="grid gap-6 rounded-2xl bg-frost p-6 sm:grid-cols-2 lg:grid-cols-4">
            {GUARANTEES.map(([icon, title, text]) => (
              <li key={title} className="flex gap-3">
                <Icon name={icon} className="mt-0.5 size-5 shrink-0 text-cobalt" />
                <div>
                  <h3 className="text-sm font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="bg-navy py-10 text-sm text-sky">
        <div className="container-page">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <p className="font-display font-semibold text-white">AbrarCampusSpace</p>
              <p className="mt-2 max-w-40">Portal Reservasi Ruangan Kampus</p>
            </div>

            <nav aria-label="Menu footer">
              <h2 className="font-semibold text-white">Menu</h2>
              <ul className="mt-2">
                {MENU.map(([to, label]) => (
                  <li key={to}>
                    <Link to={to} className="inline-block py-2 hover:text-white md:py-1">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="font-semibold text-white">Butuh bantuan?</h2>
              <p className="mt-2">Kendala AC, proyektor, atau audio?</p>
              <p>Hubungi pengelola gedung{CONTACT ? ':' : '.'}</p>
              {CONTACT && (
                <a href={contactHref} className="mt-1 inline-block py-1 font-mono text-white underline">{CONTACT}</a>
              )}
            </div>
          </div>

          <p className="mt-8 border-t border-white/10 pt-6 font-mono text-xs">
            © {new Date().getFullYear()} AbrarCampusSpace
          </p>
        </div>
      </footer>
    </>
  )
}