export const iconFor = (text) => [
  [/aula|auditorium/i, 'stage'],
  [/kelas/i, 'board'],
  [/lab/i, 'monitor'],
  [/seminar/i, 'mic'],
  [/rapat/i, 'users'],
  [/studio|diskusi/i, 'chat'],
].find(([pattern]) => pattern.test(text))?.[1] ?? 'building'

export const toDate = (d) => d.toLocaleDateString('en-CA')
export const today = () => toDate(new Date())
export const tomorrow = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return toDate(d)
}

export const isBooked = (booking, roomId, { date, start, end }) => 
  booking.some((b) => b.roomId === roomId && b.date === date && start < b.end && b.start < end)
