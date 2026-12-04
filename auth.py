from fastapi import APIRouter
from controllers.auth_controller import signup, login
from controllers.token_controller import TokenController
from models.authModel import SignupRequest, LoginRequest, TokenRequest  # 👈 import models
from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import FastAPI, UploadFile, File, Form

security = HTTPBearer()
router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/signup")
def signup_route(data:SignupRequest):
    return signup(data)

@router.post("/login")
def login_route(data:LoginRequest):
    return login(data)

@router.post("/verifyToken")
def verify_route(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    return TokenController.verify_user(token) 

@router.post("/sendOTP")
def send_otp_route(credentials: HTTPAuthorizationCredentials = Depends(security),
    type: int = Form(...) ):
    token = credentials.credentials
    return TokenController.send_email_otp(token, type)   


@router.post("/sendOTP")
def send_otp_route(credentials: HTTPAuthorizationCredentials = Depends(security),
    type: int = Form(...) ):
    token = credentials.credentials
    return TokenController.send_email_otp(token, type)

@router.post("/verifyOtp")
def verify_otp_route(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    otp: int = Form(...),
    type: int = Form(...)
):
    token = credentials.credentials
    return TokenController.verify_otp(token, otp, type)