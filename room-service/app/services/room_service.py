#import library
from sqlalchemy import select   
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.exceptions.room_exception import FloorTooHigh, RoomCodeTaken, RoomNotFound
from app.models.room_model import Room
from app.schemas.room_schema import RoomIn
from app.services.building_service import get_building
from app.services.category_service import get_category

#fungsi untuk mengambil daftar semua ruangan dari database
def list_rooms(db: Session):
    return db.scalars(select(Room).order_by(Room.id)).all()

#fungsi untuk mengambil data ruangan berdasarkan id dari database
def get_room(db:Session, room_id:int):
    room = db.get(Room, room_id)
    if room is None:
        raise RoomNotFound()
    return room

#fungsi untuk menyimpan data ruangan ke database, ruangan kosong tambah ruangan, ruangan ada update ruangan
def save_room(db: Session, data: RoomIn, room: Room | None = None):
    building = get_building(db, data.building_id)
    if data.floor > building.total_floors: #cek apakah ruangan yang di simpan melebihi lantai gedung
        raise FloorTooHigh() 
    category = get_category(db, data.category_id) #ambil category

    room = room or Room()
    for key, value in data.model_dump().items():
        setattr(room, key, value)
    room.building = building
    room.category = category
    db.add(room)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise RoomCodeTaken()
    return room

def delete_room(db: Session, room_id: int):
    db.delete(get_room(db, room_id))
    db.commit()