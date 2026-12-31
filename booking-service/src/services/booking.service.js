const { publishBookingCreated } = require("./event.service");
const { log } = require('../logger');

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

async function create(
  user,
  { roomId, startTime, endTime, purpose, participants, phone },
) {
  if (!roomId || !purpose)
    throw HttpError(400, "roomId, purpose diisi");
  if (!Number.isInteger(participants) || participants < 1) {
    throw HttpError(400, "participants harus angka bulat minimal 1");
  }

  const start = parseTime(startTime);
  const end = parseTime(endTime);
  if (start <= new Date()) throw HttpError(400, "Waktu mulai sudah lewat");
  if (end <= start || end - start > MAX) {
    throw HttpError(400, "Durasi harus 30 menit sampai 8 jam");
  }

  const room = await ensureRoomExists(roomId);
  if (room.is_active === false) throw HttpError(400, "Ruangan sedang nonaktif");
  // Ditulis "!(a <= b)" supaya ditolak juga kalau capacity tidak terkirim
  if (!(participants <= room.capacity)) {
    throw HttpError(
      400,
      `Jumlah peserta melebihi kapasitas (${room.capacity})`,
    );
  }

  const minimum = Math.ceil((room.capacity * 4) / 5);
  if (participants < minimum)
    throw HttpError(400, `Peserta minimal ${minimum} untuk ruangan ini`);

  const slots = [];
  for (let t = start.getTime(); t < end.getTime(); t += SLOT)
    slots.push(new Date(t));

  try {
    const booking = await Booking.create({
      userId: String(user.id),
      userEmail: user.email,
      roomId: String(roomId),
      startTime: start,
      endTime: end,
      purpose,
      participants,
      slots,
    });
    // Tanpa await: booking tetap berhasil walau broker bermasalah
    publishBookingCreated(booking).catch((err) =>
      log('error', { message: 'Gagal kirim event', error: err.message })
    );
    return booking;
  } catch (err) {
    if (err.code === 11000)
      throw HttpError(409, "Ruangan sudah dibooking pada jam tersebut");
    throw err;
  }
}

// Admin melihat semua, selain itu hanya miliknya
const ownOnly = (user) =>
  user.role === "admin" ? {} : { userId: String(user.id) };

const list = (user) => Booking.find(ownOnly(user)).sort({ startTime: -1 });

async function cancel(user, id) {
  const booking = await Booking.findOneAndUpdate(
    { _id: id, status: "confirmed", ...ownOnly(user) },
    { status: "cancelled", cancelledBy: user.role === "admin" ? "admin" : "user" },
    { returnDocument: "after" },
  );
  if (!booking) throw HttpError(404, "Booking tidak ditemukan");
  return booking;
}

// Dipakai route publik, jadi tanpa data pribadi
const availability = (roomId) =>
  Booking.find({
    status: "confirmed",
    endTime: { $gt: new Date() },
    ...(roomId && { roomId: String(roomId) }),
  })
    .select("roomId startTime endTime -_id")
    .sort({ startTime: 1 });

module.exports = { create, list, cancel, availability };
