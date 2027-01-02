const express = require('express');
const { randomUUID } = require('crypto');
const { context, log } = require('./logger');
const connectDb = require('./config/db');
const Booking = require('./models/booking.model');

const app = express(); //application express
app.use(express.json());

//middleware untuk logging request dan response, supaya bisa dilacak kalau ada error
app.use((req, res, next) => {
  context.run(req.get('x-request-id') || randomUUID(), () => {
    const start = Date.now(); //catat waktu mulai request, supaya bisa dihitung berapa lama request diproses
    const id = context.getStore(); //ambil requestId dari context, supaya bisa dicatat di log
    res.on('close', () => { //event close akan dipanggil ketika response sudah selesai dikirim ke client
      const status = res.statusCode;
      const level = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info';
      log(level, { requestId: id, method: req.method, path: req.originalUrl, status, ms: Date.now() - start });
    });
    next();
  });
});

app.get('/health',(_req,res) => res.json({status:'ok'}));
app.use('/bookings',require('./routes/booking.routes'));

// Middleware untuk menangani error, supaya bisa dikirim ke client dengan format JSON
app.use((err, _req, res, _next) => {
  const status = err.status || (['CastError', 'ValidationError'].includes(err.name) ? 400 : 500); //kalau error dari mongoose, statusnya 400. Kalau error dari server, statusnya 500
    if (status >= 500) log('error', { error: status === 500 ? err.stack : err.message }); //kalau error dari server, catat stack trace. Kalau error dari client, catat message saja 
  res.status(status).json({ message: status === 500 ? 'Internal server error' : err.message });//kalau error dari server, kirim message generic. Kalau error dari client, kirim message dari error
});

// Fungsi untuk memulai server, connect ke database, dan pastikan index sudah dibuat
(async () => {
  await connectDb();
  await Booking.init(); // pastikan unique index sudah dibuat
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`booking-service di port ${port}`));
})().catch((err) => {
  console.error(err);
  process.exit(1);
});