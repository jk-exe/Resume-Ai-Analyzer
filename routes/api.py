from fastapi import APIRouter
from controllers.user_controller import UserController

router = APIRouter()
user_controller = UserController()

@router.get("/users")
def get_users():
    return user_controller.get_user_list()

@router.get("/users/{user_id}")
def get_user(user_id: int):
    return user_controller.get_user_by_id(user_id)
