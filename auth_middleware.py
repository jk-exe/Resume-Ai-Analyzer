import os
import jwt
from functools import wraps
from flask import request, jsonify

JWT_SECRET = os.getenv("JWT_SECRET", "your_jwt_secret_key")

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        parts = auth_header.split()

        if len(parts) != 2 or parts[0].lower() != "bearer":
            return jsonify({"success": False, "message": "Access token required."}), 401

        token = parts[1]
        try:
            decoded = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            request.current_user = decoded  # { id, user_type }
        except jwt.ExpiredSignatureError:
            return jsonify({"success": False, "message": "Token has expired."}), 403
        except jwt.InvalidTokenError:
            return jsonify({"success": False, "message": "Invalid token."}), 403

        return f(*args, **kwargs)
    return decorated
