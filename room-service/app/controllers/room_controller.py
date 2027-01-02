from flask import request

from app.database import SessionLocal
from app.schemas.room_schema import RoomIn, RoomOut
from app.services import room_service


def _body():
    return RoomIn.model_validate(request.get_json(silent=True))


def _json(room):
    return RoomOut.model_validate(room).model_dump()

#ambil semua ruangan dari database
def index():
    with SessionLocal() as db:
        return [_json(room) for room in room_service.list_rooms(db)]

#ambil ruangan berdasarkan id dari database
def show(room_id):
    with SessionLocal() as db:
        return _json(room_service.get_room(db, room_id))

#tambah ruangan baru (POST /rooms)
def store():
    data = _body()
    with SessionLocal() as db:
        return _json(room_service.save_room(db, data)), 201

#update ruangan berdasarkan id (PUT /rooms/<room_id>)
def update(room_id):
    data = _body()
    with SessionLocal() as db:
        room = room_service.get_room(db, room_id)
        return _json(room_service.save_room(db, data, room))

#hapus ruangan berdasarkan id (DELETE /rooms/<room_id>)
def destroy(room_id):
    with SessionLocal() as db:
        room_service.delete_room(db, room_id)
    return "", 204