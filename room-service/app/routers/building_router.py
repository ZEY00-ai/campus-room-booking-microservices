from flask import Blueprint

from app.controllers import building_controller

router = Blueprint("buildings", __name__, url_prefix="/buildings")

router.get("")(building_controller.index)
router.get("/<int:building_id>")(building_controller.show)
router.post("")(building_controller.store)
router.put("/<int:building_id>")(building_controller.update)
router.delete("/<int:building_id>")(building_controller.destroy)