const { publishBookingCreated } = require("./event.service");
const { log } = require('../logger');

const Booking = require("../models/booking.model");
const { HttpError, ensureRoomExists } = require("./external.service");

const SLOT = 30 * 60 * 1000; // kelipatan 30 menit dalam milidetik
const MAX = 8 * 60 * 60 * 1000; //durasi maksimal 8 jam dalam milidetik
const HAS_TIMEZONE = /(Z|[+-]\d{2}:\d{2})$/; //regex untuk memastikan ada zona waktu di akhir string ISO 8601 dalam wib

// Fungsi untuk memvalidasi input waktu
function parseTime(value) {
  const date = new Date(value); //mengubah text jadi waktu
  if (
    typeof value !== "string" || //kalau bukan string, misal null atau number, langsung ditolak
    !HAS_TIMEZONE.test(value) || //tidak ada zona waktu di akhir string, misal 2026-12-28T09:00:00, langsung ditolak
    Number.isNaN(date.getTime())
  ) {
    throw HttpError(
      400,
      "Waktu harus ISO 8601 dengan zona, contoh 2026-12-28T09:00:00+07:00",
    );
  }
  if (date.getTime() % SLOT !== 0) //cek kelipatan 30 menit
    throw HttpError(400, "Waktu harus kelipatan 30 menit");
  return date;
}

//fungsi untuk membuat booking baru
async function create(
  user,
  { roomId, startTime, endTime, purpose, participants, phone },
) {
  if (!roomId || !purpose)
    throw HttpError(400, "roomId, purpose diisi"); //cek kalau roomId dan purpose tidak dikirim
  if (!Number.isInteger(participants) || participants < 1) {
    throw HttpError(400, "participants harus angka bulat minimal 1"); //cek kalau participants tidak dikirim atau bukan angka bulat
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

  const minimum = Math.ceil((room.capacity * 4) / 5); // minimal 80% dari kapasitas
  if (participants < minimum)
    throw HttpError(400, `Peserta minimal ${minimum} untuk ruangan ini`); //cek kalau peserta kurang dari 80% kapasitas

  const slots = []; //array untuk menampung semua slot waktu yang dibooking
  for (let t = start.getTime(); t < end.getTime(); t += SLOT) //loop dari waktu mulai sampai waktu selesai, kelipatan 30 menit
    slots.push(new Date(t));

  try { 
    const booking = await Booking.create({ // buat booking baru di database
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

// Admin bisa cancel semua, selain itu hanya miliknya
async function cancel(user, id) {
  const booking = await Booking.findOneAndUpdate(
    { _id: id, status: "confirmed", ...ownOnly(user) },
    { status: "cancelled", cancelledBy: user.role === "admin" ? "admin" : "user" }, //update status booking jadi cancelled
    { returnDocument: "after" },
  );
  if (!booking) throw HttpError(404, "Booking tidak ditemukan");
  return booking;
}

//fungsi untuk melihat semua booking yang masih aktif (belum selesai) untuk sebuah ruangan
const availability = (roomId) =>
  Booking.find({
    status: "confirmed",
    endTime: { $gt: new Date() },
    ...(roomId && { roomId: String(roomId) }),
  })
    .select("roomId startTime endTime -_id")
    .sort({ startTime: 1 });

module.exports = { create, list, cancel, availability };
