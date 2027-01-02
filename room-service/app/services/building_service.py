from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.exceptions.room_exception import (
    BuildingCodeTaken,
    BuildingInUse,
    BuildingNotFound,
    FloorsInUse,
)
from app.models.building_model import Building
from app.models.room_model import Room
from app.schemas.building_schema import BuildingIn

#ambil semua gedung dari database
def list_buildings(db: Session):
    return db.scalars(select(Building).order_by(Building.id)).all()

#ambil gedung berdasarkan id dari database
def get_building(db: Session, building_id: int):
    building = db.get(Building, building_id)
    #kalau tidak ada gedung dengan id tersebut, maka akan mengembalikan error BuildingNotFound
    if building is None:
        raise BuildingNotFound()
    return building

#tambah gedung baru atau update gedung yang sudah ada
def save_building(db: Session, data: BuildingIn, building: Building | None = None):
    #cek apakah ada ruangan yang berada di lantai lebih tinggi dari total lantai gedung yang akan di update
    if building:
        #ambil lantai tertinggi dari ruangan yang berada di gedung tersebut
        highest = db.scalar(
            select(func.max(Room.floor)).where(Room.building_id == building.id)
        )
        #kalau ada ruangan yang berada di lantai lebih tinggi dari total lantai gedung yang akan di update, maka akan mengembalikan error FloorsInUse
        if highest and data.total_floors < highest:
            raise FloorsInUse()

    building = building or Building()
    for key, value in data.model_dump().items():
        setattr(building, key, value)
    db.add(building)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise BuildingCodeTaken()
    return building

#hapus gedung berdasarkan id dari database
def delete_building(db: Session, building_id: int):
    db.delete(get_building(db, building_id))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise BuildingInUse()