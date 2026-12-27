from flask import request

from app.database import SessionLocal
from app.schemas.category_schema import CategoryIn, CategoryOut
from app.services import category_service


def _body():
    return CategoryIn.model_validate(request.get_json(silent=True))


def _json(category):
    return CategoryOut.model_validate(category).model_dump()


def index():
    with SessionLocal() as db:
        return [_json(c) for c in category_service.list_categories(db)]


def show(category_id):
    with SessionLocal() as db:
        return _json(category_service.get_category(db, category_id))


def store():
    data = _body()
    with SessionLocal() as db:
        return _json(category_service.save_category(db, data)), 201


def update(category_id):
    data = _body()
    with SessionLocal() as db:
        category = category_service.get_category(db, category_id)
        return _json(category_service.save_category(db, data, category))


def destroy(category_id):
    with SessionLocal() as db:
        category_service.delete_category(db, category_id)
    return "", 204