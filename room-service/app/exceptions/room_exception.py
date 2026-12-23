class AppError(Exception):
    status_code = 400
    message = "Terjadi kesalahan"


class RoomNotFound(AppError):
    status_code = 404
    message = "Ruangan tidak ditemukan"


class RoomCodeTaken(AppError):
    status_code = 409
    message = "Kode ruangan sudah dipakai"