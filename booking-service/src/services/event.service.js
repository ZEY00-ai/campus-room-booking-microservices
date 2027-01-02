const amqp = require('amqplib');
const { requestId, log } = require('../logger');

const QUEUE = 'booking.created';
const URL = process.env.RABBITMQ_URL || 'amqp://campus:campus123@rabbitmq:5672'; //url rabbitmq, defaultnya pakai docker-compose service name "rabbitmq"

let channelPromise; //promise untuk menyimpan channel rabbitmq, supaya tidak perlu connect ulang setiap kali publish event

// Fungsi untuk connect ke RabbitMQ dan membuat channel
async function connect() {
    const connection = await amqp.connect(URL);
    connection.on('error', (err) => log('error', { message: 'RabbitMQ error', error: err.message }));
    connection.on('close', () => { channelPromise = undefined;}); //supaya kalau koneksi ke RabbitMQ terputus, channelPromise dihapus supaya bisa connect ulang
    const channel = await connection.createChannel(); //buat channel baru
    await channel.assertQueue(QUEUE,{durable: true}); //buat queue baru kalau belum ada, durable supaya queue tetap ada walau RabbitMQ restart
    return channel;
}

// Fungsi untuk publish event booking.created ke RabbitMQ
async function publishBookingCreated(booking) {
    channelPromise ??= connect().catch((err) => {
        channelPromise = undefined;
        throw err;
    });
    // Supaya kalau koneksi ke RabbitMQ gagal, channelPromise dihapus supaya bisa connect ulang
    const channel = await channelPromise;
    const {id, userEmail, roomId, startTime, endTime} = booking; //ambil data yang dibutuhkan dari booking
    // Kirim data booking ke queue booking.created, supaya service lain bisa subscribe dan melakukan aksi sesuai kebutuhan
    channel.sendToQueue(
        QUEUE,
        Buffer.from(JSON.stringify({ requestId: requestId(), bookingId: id, userEmail, roomId, startTime, endTime })),
        {persistent: true, contentType: 'application/json'}
    );
}

module.exports = {publishBookingCreated}