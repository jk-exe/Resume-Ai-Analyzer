from fastapi import FastAPI
from routes import api

app = FastAPI()
app.include_router(api.router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Hello, world! from fast api"}
