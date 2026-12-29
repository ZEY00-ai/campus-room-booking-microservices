from flask import Flask
from pydantic import ValidationError

from app.database import Base, engine
from app.exceptions.room_exception import AppError
from app.models import room_model
from app.routers import building_router, category_router, room_router
from app.middleware.auth import require_admin
from app.logger import init_logging

app = Flask(__name__)
init_logging(app)
app.before_request(require_admin)
Base.metadata.create_all(engine)

@app.errorhandler(AppError)
def handle_app_error(exc):
    return {"detail":exc.message}, exc.status_code

@app.errorhandler(ValidationError)
def handle_validation_error(exc):
    return {"detail": exc.errors(include_url=False, include_context=False)}, 422


app.register_blueprint(room_router.router)
app.register_blueprint(building_router.router)
app.register_blueprint(category_router.router)