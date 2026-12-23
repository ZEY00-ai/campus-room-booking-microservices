from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.exceptions.room_exception import RoomCodeTaken, RoomNotFound
from app.models.room_model import Room
from app.schemas.room_schema import RoomIn

def list_rooms(db: Session):
    return db.scalars(select(Room).order_by(Room.id)).all()

def get_room(db:Session, room_id:int):
    room = db.get(Room, room_id)
    if room is None:
        raise RoomNotFound()
    return room

def save_room(db: Session, data: RoomIn, room: Room | None = None):
    room = room or Room()
    for key, value in data.model_dump().items():
        setattr(room, key, value)
    db.add(room)
    try:
        db.commit()
    except IntegrityError:
        db.roolback()
        raise RoomCodeTaken()
    return room

def delete_room(db: Session, room_id: int):
    db.delete(get_room(db, room_id))
    db.commit()