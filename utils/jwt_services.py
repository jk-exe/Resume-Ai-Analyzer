import jwt
from datetime import datetime, timedelta
import os
import re
import bcrypt

class JWTService:
    def __init__(self, secret_key: str, algorithm: str = "HS256", expire_days: int = os.getenv("JWT_EXPIRY_DAYS", 1)):
        self.secret_key = secret_key
        self.algorithm = algorithm
        self.expire_days = expire_days

    # 🔸 Create Token
    def create_token(self, data: dict):
        to_encode = data.copy()
        expire = datetime.utcnow() + timedelta(days=self.expire_days)
        to_encode.update({"exp": expire})

        token = jwt.encode(to_encode, self.secret_key, algorithm=self.algorithm)
        return token

    # 🔸 Decode Token
    def decode_token(self, token: str):
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            return payload

        except jwt.PyJWTError:
            return None

    # 🔸 Verify Token (returns user_id)
    def verify_token(self, token: str):
        payload = self.decode_token(token)

        if not payload:
            return None

        user_id = payload.get("user_id")
        if not user_id:
            return None

        return user_id