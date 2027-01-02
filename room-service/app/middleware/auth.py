import os
import jwt
from flask import request

#kunci rahasia, harus sama dengan auth service
JWT_SECRET = os.environ["JWT_SECRET"]

#fungsi untuk memeriksa apakah request memiliki token JWT yang valid dan memiliki role admin
def require_admin():
    #kalau request method adalah GET, HEAD, atau OPTIONS, maka tidak perlu memeriksa token
    if request.method in ("GET", "HEAD", "OPTIONS"):
        return None

    #ambil token dari header Authorization
    scheme, _, token = request.headers.get("Authorization","").partition(" ")
    #cek apakah scheme adalah Bearer dan token tidak kosong
    if scheme.lower() != "bearer" or not token:
        return {"detail": "Token tidak ada"}, 401

    #cek apakah token valid dan memiliki role admin
    try:
        claims = jwt.decode(
            token,
            JWT_SECRET,
            algorithms=["HS256"],
            options={"require": ["exp"], "verify_sub": False},
        )
    except jwt.InvalidTokenError:
        return {"detail": "Token tidak valid atau kedaluwarsa"}, 401

    #cek apakah role adalah admin
    if claims.get("role") != "admin":
        return {"detail": "Khusus admin"}, 403