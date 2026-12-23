from sqlalchemy.orm import Session

from app.schemas.room_schema import RoomIn
from app.services import room_service

def index(db:Session):
    return room_service.list_rooms(db)

def show(db:Session, room_id:int):
    return room_service.get_room(db, room_id)

def store(db:Session, data:RoomIn):
    return room_service.save_room(db, data)

def update(db:Session, room_id: int, data:RoomIn):
    room = room_service.get_room(db, room_id)
    return room_service.save_room(db, data, room)

def destroy(db: Session, room_id: int):
    room_service.delete_room(db, room_id)