import json
import time
import uuid
from datetime import datetime, timezone

from flask import g, request


def init_logging(app):
    @app.before_request
    def start():
        g.start = time.perf_counter()
        g.request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())

    @app.after_request
    def finish(response):
        status = response.status_code
        print(json.dumps({
            "time": datetime.now(timezone.utc).isoformat(),
            "level": "error" if status >= 500 else "warn" if status >= 400 else "info",
            "service": "room-service",
            "requestId": g.request_id,
            "method": request.method,
            "path": request.path,
            "status": status,
            "ms": round((time.perf_counter() - g.start) * 1000),
        }), flush=True)
        return response