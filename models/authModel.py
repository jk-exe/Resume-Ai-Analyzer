from pydantic import BaseModel
class SignupRequest(BaseModel):
    name: str
    password: str
    email: str
    mobile: str
    user_type: str
class LoginRequest(BaseModel):
    contact: str
    password: str
class TokenRequest(BaseModel):
    token: str