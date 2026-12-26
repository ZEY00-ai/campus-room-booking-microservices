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


def list_buildings(db: Session):
    return db.scalars(select(Building).order_by(Building.id)).all()


def get_building(db: Session, building_id: int):
    building = db.get(Building, building_id)
    if building is None:
        raise BuildingNotFound()
    return building


def save_building(db: Session, data: BuildingIn, building: Building | None = None):
    if building:
        highest = db.scalar(
            select(func.max(Room.floor)).where(Room.building_id == building.id)
        )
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


def delete_building(db: Session, building_id: int):
    db.delete(get_building(db, building_id))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise BuildingInUse()