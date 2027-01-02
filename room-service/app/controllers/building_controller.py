from flask import request

from app.database import SessionLocal
from app.schemas.building_schema import BuildingIn, BuildingOut
from app.services import building_service

#ambil json dari request body dan validasi dengan schema BuildingIn
def _body():
    return BuildingIn.model_validate(request.get_json(silent=True))

#mengubah objeck databse menjadi dictionary agar bisa diubah menjadi json
def _json(building):
    return BuildingOut.model_validate(building).model_dump()

#ambil semua gedung dari database
def index():
    with SessionLocal() as db: #buka sesi otomatis menutup sesi setelah selesai
        return [_json(b) for b in building_service.list_buildings(db)]

#ambil gedung berdasarkan id dari database (GET /buildings/<building_id>)
def show(building_id):
    with SessionLocal() as db: 
        return _json(building_service.get_building(db, building_id))

#tambah gedung baru
def store():
    data = _body() #validasi request body dengan schema BuildingIn
    with SessionLocal() as db:
        return _json(building_service.save_building(db, data)), 201

#update gedung berdasarkan id (PUT /buildings/<building_id>)
def update(building_id):
    data = _body()
    with SessionLocal() as db:
        building = building_service.get_building(db, building_id) #ambil yang lama kalau tidak ada 404
        return _json(building_service.save_building(db, data, building))

#hapus gedung berdasarkan id (DELETE /buildings/<building_id>)
def destroy(building_id):
    with SessionLocal() as db:
        building_service.delete_building(db, building_id)
    return "", 204 #berhasil tampa isi