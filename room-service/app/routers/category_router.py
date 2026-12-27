from flask import Blueprint

from app.controllers import category_controller

router = Blueprint("categories", __name__, url_prefix="/categories")

router.get("")(category_controller.index)
router.get("/<int:category_id>")(category_controller.show)
router.post("")(category_controller.store)
router.put("/<int:category_id>")(category_controller.update)
router.delete("/<int:category_id>")(category_controller.destroy)