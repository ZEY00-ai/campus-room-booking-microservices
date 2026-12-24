from flask import request

from app.database import SessionLocal
from app.schemas.room_schema import RoomIn, RoomOut
from app.services import room_service


def _body():
    return RoomIn.model_validate(request.get_json(silent=True))


def _json(room):
    return RoomOut.model_validate(room).model_dump()


def index():
    with SessionLocal() as db:
        return [_json(room) for room in room_service.list_rooms(db)]


def show(room_id):
    with SessionLocal() as db:
        return _json(room_service.get_room(db, room_id))


def store():
    data = _body()
    with SessionLocal() as db:
        return _json(room_service.save_room(db, data)), 201


def update(room_id):
    data = _body()
    with SessionLocal() as db:
        room = room_service.get_room(db, room_id)
        return _json(room_service.save_room(db, data, room))


def destroy(room_id):
    with SessionLocal() as db:
        room_service.delete_room(db, room_id)
    return "", 204