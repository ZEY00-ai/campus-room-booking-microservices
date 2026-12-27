class AppError(Exception):
    status_code = 400
    message = "Terjadi kesalahan"


class RoomNotFound(AppError):
    status_code = 404
    message = "Ruangan tidak ditemukan"


class RoomCodeTaken(AppError):
    status_code = 409
    message = "Kode ruangan sudah dipakai"

class BuildingNotFound(AppError):
    status_code = 404
    message = "Gedung tidak ditemukan"


class BuildingCodeTaken(AppError):
    status_code = 409
    message = "Kode gedung sudah dipakai"


class BuildingInUse(AppError):
    status_code = 409
    message = "Gedung masih punya ruangan"


class FloorTooHigh(AppError):
    status_code = 422
    message = "Lantai melebihi jumlah lantai gedung"


class FloorsInUse(AppError):
    status_code = 409
    message = "Ada ruangan di lantai yang lebih tinggi dari total_floors baru"

class CategoryNotFound(AppError):
    status_code = 404
    message = "Kategori tidak ditemukan"


class CategoryCodeTaken(AppError):
    status_code = 409
    message = "Kode kategori sudah dipakai"


class CategoryInUse(AppError):
    status_code = 409
    message = "Kategori masih dipakai ruangan"