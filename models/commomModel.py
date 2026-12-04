from pydentic import BaseModel
class ResumeRequest(BaseModel):
    name: str
    email: str
    mobile: str
    experience: int
    skills: list[str]