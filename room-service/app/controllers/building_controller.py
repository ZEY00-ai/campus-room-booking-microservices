from flask import request

from app.database import SessionLocal
from app.schemas.building_schema import BuildingIn, BuildingOut
from app.services import building_service


def _body():
    return BuildingIn.model_validate(request.get_json(silent=True))


def _json(building):
    return BuildingOut.model_validate(building).model_dump()


def index():
    with SessionLocal() as db:
        return [_json(b) for b in building_service.list_buildings(db)]


def show(building_id):
    with SessionLocal() as db:
        return _json(building_service.get_building(db, building_id))


def store():
    data = _body()
    with SessionLocal() as db:
        return _json(building_service.save_building(db, data)), 201


def update(building_id):
    data = _body()
    with SessionLocal() as db:
        building = building_service.get_building(db, building_id)
        return _json(building_service.save_building(db, data, building))


def destroy(building_id):
    with SessionLocal() as db:
        building_service.delete_building(db, building_id)
    return "", 204