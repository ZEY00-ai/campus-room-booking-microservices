import json
import logging
import os
from datetime import datetime, timezone

import pika #rabbitmq client library

QUEUE = "booking.created" #nama antrian yang akan didengarkan. Sesuaikan dengan nama event yang dikirim oleh room-service
URL = os.environ.get("RABBITMQ_URL", "amqp://campus:campus123@rabbitmq:5672") #alamat utl rabbitmq

#cetak pesan aja
logging.basicConfig(level=logging.INFO, format="%(message)s")
#kurangi pesan pika (rabbitmq client library) yang terlalu banyak
logging.getLogger("pika").setLevel(logging.WARNING)

#fungsi untuk mencetak log ke console dengan format json
def log(level, message, **data): #**data: field tambahan, bisa diisi dengan requestId, bookingId, roomId, startTime, userEmail
    logging.log(getattr(logging, level.upper()), json.dumps({
        "time": datetime.now(timezone.utc).isoformat(),
        "level": level,
        "service": "notification-consumer",
        "message": message,
        **data, #gabungkan field tambahan ke dalam dictionary log
    }))

#fungsi untuk menangani pesan dari antrian rabbitmq
def handle(channel, method, properties, body):
    try:
        data = json.loads(body) #uabh pesan json menjadi dictionary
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