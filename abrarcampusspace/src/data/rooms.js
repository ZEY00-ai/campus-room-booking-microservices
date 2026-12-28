export const CATEGORIES = [
  { id: 'auditirium', icon: 'stage'},
  { id: 'seminar', icon: 'board'},
  { id: 'lab', icon: 'monitor'},
  { id: 'rapat', icon: 'users'},
  { id: 'studio', icon: 'chat'}
]

export const toDate = (d) => d.toLocaleDateString('en-CA')
export const today = () => toDate(new Date())
export const tomorrow = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return toDate(d)
}

export const isBooked = (booking, roomId, { date, start, end }) => 
  booking.some((b) => b.roomId === roomId && b.date === date && start < b.end && b.start < end)
