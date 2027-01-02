from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.exceptions.room_exception import (
    CategoryCodeTaken,
    CategoryInUse,
    CategoryNotFound,
)
from app.models.category_model import Category
from app.schemas.category_schema import CategoryIn

#get semua kategori
def list_categories(db: Session):
    return db.scalars(select(Category).order_by(Category.id)).all()

#get kategori berdasarkan id
def get_category(db: Session, category_id: int):
    category = db.get(Category, category_id)
    #kalau tidak ada kategori dengan id tersebut, maka akan mengembalikan error CategoryNotFound
    if category is None:
        raise CategoryNotFound()
    return category

#tambah kategori baru atau update kategori yang sudah ada
def save_category(db: Session, data: CategoryIn, category: Category | None = None):
    category = category or Category()
    for key, value in data.model_dump().items():
        setattr(category, key, value)
    db.add(category)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise CategoryCodeTaken()
    return category

#hapus kategori berdasarkan id
def delete_category(db: Session, category_id: int):
    db.delete(get_category(db, category_id))
    try:
        db.commit()
    except IntegrityError: #ditolak karena kategori masih digunakan oleh ruangan
        db.rollback()
        raise CategoryInUse()