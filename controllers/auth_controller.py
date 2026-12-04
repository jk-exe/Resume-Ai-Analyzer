import re
import os
import bcrypt
import jwt
from datetime import datetime, timedelta, timezone
from pydantic import BaseModel
from config.db import get_connection
from utils.jwt_services import JWTService

jwt_service = JWTService(secret_key=os.getenv("JWT_SECRET", "your_jwt_secret_key"))
JWT_SECRET = os.getenv("JWT_SECRET", "your_jwt_secret_key")
JWT_EXPIRY_DAYS = int(os.getenv("JWT_EXPIRY_DAYS", 1))

class SignupRequest(BaseModel):
    name: str
    email: str
    mobile: str
    password: str
    user_type: str

class LoginRequest(BaseModel):
    contact: str
    password: str

# ─── Helpers ─────────────────────────────────────────────────────────────────

def is_email(value: str) -> bool:
    return bool(re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', value))

def is_mobile(value: str) -> bool:
    return bool(re.match(r'^\+?[0-9]{7,15}$', value))

def make_token(user_id: int, user_type: str) -> str:
    payload = {
        "id": user_id,
        "user_type": user_type,
        "exp": datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRY_DAYS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


# ─── SIGNUP ──────────────────────────────────────────────────────────────────

def signup(data: SignupRequest):
    name = data.name.strip()
    email = data.email.strip()
    mobile = data.mobile.strip()
    password = data.password
    user_type = data.user_type
    
    if not all([name, email, mobile, password, user_type]):
        return {"success": False, "message": "All fields are required"}

    if user_type not in ("1", "2"):
        return {"success": False, "message": "Invalid user_type"}

    if len(password) < 6:
        return {"success": False, "message": "Password must be at least 6 characters"}

    if not is_email(email):
        return {"success": False, "message": "Invalid email"}

    if not is_mobile(mobile):
        return {"success": False, "message": "Invalid mobile number"}

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    
    #print("Signup data:", data.dict())  # Debug log
    try:
        cursor.execute(
            "SELECT id FROM users WHERE email = %s OR mobile = %s",
            (email, mobile)
        )
        if cursor.fetchone():
            return {"success": False, "message": "User already exists"}

        hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

        cursor.execute(
            "INSERT INTO users (name, email, mobile, password, user_type) VALUES (%s, %s, %s, %s, %s)",
            (name, email, mobile, hashed, user_type)
        )
        conn.commit()
        new_id = cursor.lastrowid
        cursor.execute(
            "SELECT id,name,user_type,email FROM users WHERE id = %s",
            (new_id,)
        )
        new_user = cursor.fetchone()
        if not new_user:
            return {"success": False, "message": "Failed to create user"}

        #token = make_token(new_id, user_type)
        token = jwt_service.create_token({"user_id": new_id, "user_type": user_type});
        return {
            "success": True,
            "message": "Account created",
            "token": token,
            "user": {
                "id": new_user["id"],
                "name": new_user["name"],
                "email": new_user["email"],
                "user_type": new_user["user_type"]
            }
        }

    except Exception as e:
        conn.rollback()
        print("Signup error:", e)
        return {"success": False, "message": e}

    finally:
        cursor.close()
        conn.close()
# ─── LOGIN ───────────────────────────────────────────────────────────────────
def login(data: LoginRequest):
    contact = data.contact.strip()
    password = data.password

    if not contact or not password:
        return {"success": False, "message": "Missing fields"}

    email = mobile = None
    if is_email(contact):
        email = contact.lower()
    elif is_mobile(contact):
        mobile = contact
    else:
        return {"success": False, "message": "Invalid contact"}

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id, password, user_type,name,email,mobile FROM users WHERE email = %s OR mobile = %s",
            (email, mobile)
        )
        user = cursor.fetchone()

        if not user or not bcrypt.checkpw(password.encode(), user["password"].encode()):
            return {"success": False, "message": "Invalid credentials"}

        token = make_token(user["id"], user["user_type"])

        return {
            "success": True,
            "message": "Login successful",
            "token": token,
            "user": {
                "id": user["id"],
                "name": user["name"],
                "user_type": user["user_type"],
                "email":user["email"],
                "mobile":user["mobile"]
            }
        }

    except Exception as e:
        print("Login error:", e)
        return {"success": False, "message": "Server error"}

    finally:
        cursor.close()
        conn.close()
