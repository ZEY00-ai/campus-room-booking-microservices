import json
import logging
import os
from datetime import datetime, timezone

import pika

QUEUE = "booking.created"
URL = os.environ.get("RABBITMQ_URL", "amqp://campus:campus123@rabbitmq:5672")

logging.basicConfig(level=logging.INFO, format="%(message)s")
logging.getLogger("pika").setLevel(logging.WARNING)


def log(level, message, **data):
    logging.log(getattr(logging, level.upper()), json.dumps({
        "time": datetime.now(timezone.utc).isoformat(),
        "level": level,
        "service": "notification-consumer",
        "message": message,
        **data,
    }))


def handle(channel, method, properties, body):
    try:
        data = json.loads(body)
        log(
            "info", "Notifikasi booking",
            requestId=data.get("requestId"), bookingId=data["bookingId"],
            roomId=data["roomId"], startTime=data["startTime"], userEmail=data["userEmail"],
        )
    except (ValueError, KeyError, TypeError, AttributeError):
        log("error", "Pesan tidak valid, dibuang", body=body.decode(errors="replace"))
        channel.basic_nack(method.delivery_tag, requeue=False)
        return
    channel.basic_ack(method.delivery_tag)


channel = pika.BlockingConnection(pika.URLParameters(URL)).channel()
channel.queue_declare(queue=QUEUE, durable=True)
channel.basic_consume(queue=QUEUE, on_message_callback=handle)
log("info", f"Menunggu event {QUEUE}")
channel.start_consuming()