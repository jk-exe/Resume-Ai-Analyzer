from fastapi import FastAPI
from fastapi import APIRouter
from auth import router   # 👈 import from auth.py
from controllers.resume_controller import router as resume_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI();
origins = [
    "http://localhost:4200",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
#router = APIRouter(prefix="/auth")

@router.get('/')
def index():
    return {'message': 'Auth API is running'}
app.include_router(router);
app.include_router(resume_router);