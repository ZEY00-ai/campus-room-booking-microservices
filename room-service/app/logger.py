import json
import time #mengukur waktu eksekusi request
import uuid #membut id acak
from datetime import datetime, timezone

from flask import g, request

#fungsi untuk menginisialisasi logging di flask app
def init_logging(app):
    #di jalankan sebelum request masuk, untuk mencatat waktu mulai request dan membuat request id
    @app.before_request
    def start():
        g.start = time.perf_counter() #catat waktu mulai request
        #pakai request id dari header X-Request-ID kalau ada, kalau tidak buat id acak baru
        g.request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())

    #di jalankan setelah request selesai, untuk mencatat waktu selesai request dan status code
    @app.after_request
    def finish(response):
        status = response.status_code
        print(json.dumps({
            "time": datetime.now(timezone.utc).isoformat(),
            #500 ke atas dianggap error, 400-499 dianggap warning, 200-399 dianggap info
            "level": "error" if status >= 500 else "warn" if status >= 400 else "info",
            "service": "room-service",
            "requestId": g.request_id, #untuk melacak request antar service, bisa dicatat di log service lain juga
            "method": request.method,
            "path": request.path,
            "status": status,
            "ms": round((time.perf_counter() - g.start) * 1000), #lama proses dalam milidetik
        }), flush=True) #langsung tercatat di docker log
        return response