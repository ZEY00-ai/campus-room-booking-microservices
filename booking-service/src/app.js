const express = require('express');
const connectDb = require('./config/db');
const Booking = require('./models/booking.model');

const app = express();
app.use(express.json());
app.get('/health',(_req,res) => res.json({status:'ok'}));
app.use('/bookings',require('./routes/booking.routes'));

app.use((err, _req, res, _next) => {
  const status = err.status || (['CastError', 'ValidationError'].includes(err.name) ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Internal server error' : err.message });
});

(async () => {
  await connectDb();
  await Booking.init(); // pastikan unique index sudah dibuat
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`booking-service di port ${port}`));
})().catch((err) => {
  console.error(err);
  process.exit(1);
});