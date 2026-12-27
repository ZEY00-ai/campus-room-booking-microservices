import os
import jwt
from flask import request

JWT_SECRET = os.environ["JWT_SECRET"]

def require_admin():
    if request.method in ("GET", "HEAD", "OPTIONS"):
        return None

    scheme, _, token = request.headers.get("Authorization","").partition(" ")
    if scheme.lower() != "bearer" or not token:
        return {"detail": "Token tidak ada"}, 401

    try:
        claims = jwt.decode(
            token,
            JWT_SECRET,
            algorithms=["HS256"],
            options={"require": ["exp"], "verify_sub": False},
        )
    except jwt.InvalidTokenError:
        return {"detail": "Token tidak valid atau kedaluwarsa"}, 401

    if claims.get("role") != "admin":
        return {"detail": "Khusus admin"}, 403