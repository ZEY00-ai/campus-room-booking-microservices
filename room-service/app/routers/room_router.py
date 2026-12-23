from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.controllers import room_controller
from app.database import get_db
from app.schemas.room_schema import RoomIn, RoomOut

router = APIRouter(prefix="/rooms", tags=["rooms"])


@router.get("", response_model=list[RoomOut])
def index(db: Session = Depends(get_db)):
    return room_controller.index(db)


@router.get("/{room_id}", response_model=RoomOut)
def show(room_id: int, db: Session = Depends(get_db)):
    return room_controller.show(db, room_id)


@router.post("", response_model=RoomOut, status_code=201)
def store(data: RoomIn, db: Session = Depends(get_db)):
    return room_controller.store(db, data)


@router.put("/{room_id}", response_model=RoomOut)
def update(room_id: int, data: RoomIn, db: Session = Depends(get_db)):
    return room_controller.update(db, room_id, data)


@router.delete("/{room_id}", status_code=204)
def destroy(room_id: int, db: Session = Depends(get_db)):
    room_controller.destroy(db, room_id)