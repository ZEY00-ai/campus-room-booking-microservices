const amqp = require('amqplib');
const { requestId, log } = require('../logger');

const QUEUE = 'booking.created';
const URL = process.env.RABBITMQ_URL || 'amqp://campus:campus123@rabbitmq:5672';

let channelPromise;

async function connect() {
    const connection = await amqp.connect(URL);
    connection.on('error', (err) => log('error', { message: 'RabbitMQ error', error: err.message }));
    connection.on('close', () => { channelPromise = undefined;});
    const channel = await connection.createChannel();
    await channel.assertQueue(QUEUE,{durable: true});
    return channel;
}

async function publishBookingCreated(booking) {
    channelPromise ??= connect().catch((err) => {
        channelPromise = undefined;
        throw err;
    });
    const channel = await channelPromise;
    const {id, userEmail, roomId, startTime, endTime} = booking;
    channel.sendToQueue(
        QUEUE,
        Buffer.from(JSON.stringify({ requestId: requestId(), bookingId: id, userEmail, roomId, startTime, endTime })),
        {persistent: true, contentType: 'application/json'}
    );
}

module.exports = {publishBookingCreated}