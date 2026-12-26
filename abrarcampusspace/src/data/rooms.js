export const CATEGORIES = [
  { id: 'all', label: 'Semua Ruangan', icon: 'grid' },
  { id: 'auditorium', label: 'Auditorium', icon: 'stage' },
  { id: 'seminar', label: 'Ruang Seminar', icon: 'board' },
  { id: 'lab', label: 'Lab Komputer', icon: 'monitor' },
  { id: 'rapat', label: 'Ruang Rapat', icon: 'users' },
  { id: 'studio', label: 'Studio Diskusi', icon: 'chat' },
]

export const BUILDINGS = ['Gedung A', 'Gedung C', 'Gedung Rektorat']

export const ROOMS = [
  { id: 'GD-R101', name: 'Auditorium Utama', category: 'auditorium', building: 'Gedung Rektorat', capacity: 500, facilities: ['Sound System', 'LED Wall', 'AC'] },
  { id: 'GD-A301', name: 'Ruang Seminar A', category: 'seminar', building: 'Gedung A', capacity: 120, facilities: ['Proyektor', 'Mikrofon', 'AC'] },
  { id: 'GD-A302', name: 'Ruang Seminar B', category: 'seminar', building: 'Gedung A', capacity: 80, facilities: ['Proyektor', 'Papan Tulis', 'AC'] },
  { id: 'GD-C204', name: 'Lab Komputasi Terpadu', category: 'lab', building: 'Gedung C', capacity: 40, facilities: ['40 PC', 'LAN', 'Proyektor'] },
  { id: 'GD-C205', name: 'Lab Jaringan', category: 'lab', building: 'Gedung C', capacity: 32, facilities: ['Router', '32 PC', 'AC'] },
  { id: 'GD-R202', name: 'Ruang Rapat Senat', category: 'rapat', building: 'Gedung Rektorat', capacity: 30, facilities: ['Video Conference', 'TV 75"', 'AC'] },
  { id: 'GD-A105', name: 'Studio Diskusi 1', category: 'studio', building: 'Gedung A', capacity: 8, facilities: ['Whiteboard', 'Wi-Fi'] },
  { id: 'GD-C110', name: 'Studio Diskusi 2', category: 'studio', building: 'Gedung C', capacity: 12, facilities: ['Smart TV', 'Wi-Fi'] },
]

export const toDate = (d) => d.toLocaleDateString('en-CA') // YYYY-MM-DD, waktu lokal
export const today = () => toDate(new Date())
export const tomorrow = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return toDate(d)
}

export const isBooked = (bookings, roomId, { date, start, end }) =>
  bookings.some((b) => b.roomId === roomId && b.date === date && start < b.end && b.start < end)

export const seedBookings = () => [
  { id: 'BK-001', roomId: 'GD-A302', date: tomorrow(), start: '09:00', end: '11:00' },
  { id: 'BK-002', roomId: 'GD-C204', date: tomorrow(), start: '08:00', end: '12:00' },
  { id: 'BK-003', roomId: 'GD-R202', date: tomorrow(), start: '10:00', end: '12:00' },
]