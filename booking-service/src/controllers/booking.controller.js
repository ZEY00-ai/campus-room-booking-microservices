const service = require('../services/booking.service');

// Controller untuk membuat booking baru
exports.create = async (req, res) => {
  const data = await service.create(req.user, req.body ?? {}); //ambil data dari body request, kalau body tidak ada, pakai object kosong
  res.status(201).json({ data });
};

//untuk get booking yang sudah dibuat oleh user
exports.list = async (req, res) => {
  res.json({ data: await service.list(req.user) });
};

// Controller untuk membatalkan booking
exports.cancel = async (req, res) => {
  res.json({ data: await service.cancel(req.user, req.params.id) });
};

// Controller untuk melihat semua booking yang masih aktif (belum selesai) untuk sebuah ruangan
exports.availability = async (req, res) => {
  res.json({ data: await service.availability(req.query.roomId) });
};