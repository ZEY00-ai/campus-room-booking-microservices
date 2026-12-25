const Booking = require("../models/booking.model");
const { HttpError, ensureRoomExists } = require("./external.service");

const SLOT = 30 * 60 * 1000;
const MAX = 8 * 60 * 60 * 1000;
const HAS_TIMEZONE = /(Z|[+-]\d{2}:\d{2})$/;

function parseTime(value) {
  const date = new Date(value);
  if (
    typeof value !== "string" ||
    !HAS_TIMEZONE.test(value) ||
    Number.isNaN(date.getTime())
  ) {
    throw HttpError(
      400,
      "Waktu harus ISO 8601 dengan zona, contoh 2026-12-28T09:00:00+07:00",
    );
  }
  if (date.getTime() % SLOT !== 0)
    throw HttpError(400, "Waktu harus kelipatan 30 menit");
  return date;
}

async function create(userId, { roomId, startTime, endTime, purpose }) {
  if (!roomId || !purpose)
    throw HttpError(400, "roomId dan purpose wajib diisi");

  const start = parseTime(startTime);
  const end = parseTime(endTime);

  if (start <= new Date()) throw HttpError(400, "Waktu mulai sudah lewat");
  if (end <= start || end - start > MAX) {
    throw HttpError(400, "Durasi harus 30 menit sampai 8 jam");
  }

  await ensureRoomExists(roomId);

  const slots = [];
  for (let t = start.getTime(); t < end.getTime(); t += SLOT)
    slots.push(new Date(t));

  try {
    return await Booking.create({
      userId,
      roomId: String(roomId),
      startTime: start,
      endTime: end,
      purpose,
      slots,
    });
  } catch (err) {
    if (err.code === 11000)
      throw HttpError(409, "Ruangan sudah dibooking pada jam tersebut");
    throw err;
  }
}

const listByUser = (userId) => Booking.find({ userId }).sort({ startTime: -1 });

async function cancel(userId, id) {
  const booking = await Booking.findOneAndUpdate(
    { _id: id, userId, status: "confirmed" },
    { status: "cancelled" },
    { returnDocument: "after" },
  );

  if(!booking)
    throw HttpError(404,'Booking Tidak Ditemukan');
  return booking;
}

module.exports = {create,listByUser,cancel};