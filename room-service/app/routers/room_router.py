from flask import Blueprint

from app.controllers import room_controller

router = Blueprint("rooms", __name__, url_prefix="/rooms")

router.get("")(room_controller.index)
router.get("/<int:room_id>")(room_controller.show)
router.post("")(room_controller.store)
router.put("/<int:room_id>")(room_controller.update)
router.delete("/<int:room_id>")(room_controller.destroy)