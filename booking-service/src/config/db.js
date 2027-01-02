const mongoose = require('mongoose');

module.exports = () =>
    mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/booking_db'); //url mongo, defaultnya pakai docker-compose service name "mongo"