from fastapi import APIRouter, Depends, Form
from config.db import get_connection
from utils.jwt_services import JWTService
import os
from fastapi import HTTPException
jwt_service = JWTService(os.getenv("JWT_SECRET", "your_jwt_secret_key"))
import random

class TokenController:

    @staticmethod
    def verify_user(token: str):
        payload = jwt_service.decode_token(token)

        if not payload:
            raise HTTPException(status_code=401, detail="Invalid or expired token")

        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token payload")

        # DB check
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()

        cursor.close()
        conn.close()

        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        return {"success": True, "user": user}

    @staticmethod
    def send_email_otp(token: str,type: int):
        # Decode token
        payload = jwt_service.decode_token(token)
    

        if not payload:
            raise HTTPException(status_code=401, detail="Invalid or expired token")

        user_id = payload.get("user_id")

        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token payload")

        # DB connection
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        # Fetch user
        cursor.execute(
            "SELECT id, email, mobile FROM users WHERE id = %s",
            (user_id,)
        )

        user = cursor.fetchone()

        if not user:
            cursor.close()
            conn.close()
            raise HTTPException(status_code=404, detail="User not found")

        contact = user.get("mobile") if type == 1 else user.get("email")
        

        if not contact:
            cursor.close()
            conn.close()
            raise HTTPException(status_code=400, detail="Contact not found")

        # Generate random 6 digit OTP
        otp = random.randint(100000, 999999)

        # Insert OTP into otp table
        query = """
            INSERT INTO otp (
                userId,
                otpType,
                contact,
                otp
            )
            VALUES (%s, %s, %s,%s)
        """

        values = (
            user_id,
            type,              # 2 = email
            contact,
            otp
        )

        cursor.execute(query, values)
        conn.commit()

        cursor.close()
        conn.close()

        return {
            "success": True,
            "message": "OTP generated successfully",
            "contact": contact,
            "otp": otp
        }

    @staticmethod
    def verify_otp(token: str, otp: int, type: int):

        # Decode token
        payload = jwt_service.decode_token(token)

        if not payload:
            raise HTTPException(status_code=401, detail="Invalid or expired token")

        user_id = payload.get("user_id")

        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token payload")

        # DB connection
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        # Fetch user
        cursor.execute(
            "SELECT id, email, mobile FROM users WHERE id = %s",
            (user_id,)
        )

        user = cursor.fetchone()

        if not user:
            cursor.close()
            conn.close()
            raise HTTPException(status_code=404, detail="User not found")

        # Determine contact
        contact = user.get("mobile") if type == 1 else user.get("email")

        if not contact:
            cursor.close()
            conn.close()
            raise HTTPException(status_code=400, detail="Contact not found")

        # Check OTP
        cursor.execute(
            """
            SELECT id, otp
            FROM otp
            WHERE contact = %s
            AND otp = %s
            AND otpType = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (contact, otp, type)
        )

        otp_data = cursor.fetchone()

        if not otp_data:
            cursor.close()
            conn.close()
            raise HTTPException(status_code=400, detail="Invalid OTP")

        # Delete OTP after successful verification
        cursor.execute(
            "DELETE FROM otp WHERE id = %s",
            (otp_data["id"],)
        )

        conn.commit()

        cursor.close()
        conn.close()

        return {
            "success": True,
            "message": "OTP verified successfully"
        }