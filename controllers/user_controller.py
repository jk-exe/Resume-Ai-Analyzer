class UserController:
    def __init__(self):
        pass

    def get_user_list(self):
        return [
            {"id": 1, "name": "jai"},
            {"id": 2, "name": "Bob"}
        ]
    
    
    def get_user_by_id(self, user_id: int):
        return {"id": user_id, "name": f"User {user_id}"}
        
