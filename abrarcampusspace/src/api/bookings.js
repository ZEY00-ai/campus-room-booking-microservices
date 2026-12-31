import { request } from './client'
import { getToken } from './auth'

const ZONE = 'Asia/Jakarta'
const toIso = (date, time) => `${date}T${time}:00+07:00`
const clock = (d) => d.toLocaleTimeString('en-GB', { timeZone: ZONE, hour: '2-digit', minute: '2-digit' })

const toView = (b) => {
  const start = new Date(b.startTime)
  return {
    id: b._id,
    roomId: b.roomId,
    date: start.toLocaleDateString('en-CA', { timeZone: ZONE }),
    start: clock(start),
    end: clock(new Date(b.endTime)),
    purpose: b.purpose,
    participants: b.participants,
    owner: b.userEmail,
    status: b.status?.toUpperCase(),
    phone: b.phone,
    cancelledBy: b.cancelledBy,
  }
}

export async function fetchSlots() {
  const { data } = await request('/bookings/availability')
  return data.map(toView)
}

export async function fetchBookings() {
  const { data } = await request('/bookings', { token: getToken() })
  return data.filter((b) => b.status === 'confirmed' || b.cancelledBy === 'admin').map(toView)
}

export const createBooking = ({ roomId, date, start, end, purpose, participants, phone }) =>
  request('/bookings', {
    method: 'POST',
    token: getToken(),
    body: { roomId: String(roomId), startTime: toIso(date, start), endTime: toIso(date, end), purpose, participants, phone },
  })

export const cancelBooking = (id) => request(`/bookings/${id}/cancel`, { method: 'PATCH', token: getToken() })