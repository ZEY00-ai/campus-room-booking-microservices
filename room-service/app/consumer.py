import json
import logging
import os

import pika

QUEUE = "booking.created"
URL = os.environ.get("RABBITMQ_URL", "amqp://campus:campus123@rabbitmq:5672")

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logging.getLogger("pika").setLevel(logging.WARNING)


def handle(channel, method, properties, body):
    try:
        data = json.loads(body)
        logging.info(
            "Notifikasi: booking %s, ruangan %s, mulai %s, untuk %s",
            data["bookingId"], data["roomId"], data["startTime"], data["userEmail"],
        )
    except (ValueError, KeyError, TypeError):
        logging.error("Pesan tidak valid, dibuang: %r", body)
        channel.basic_nack(method.delivery_tag, requeue=False)
        return
    channel.basic_ack(method.delivery_tag)


channel = pika.BlockingConnection(pika.URLParameters(URL)).channel()
channel.queue_declare(queue=QUEUE, durable=True)
channel.basic_consume(queue=QUEUE, on_message_callback=handle)
logging.info("Menunggu event %s", QUEUE)
channel.start_consuming()