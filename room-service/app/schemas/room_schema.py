from pydantic import BaseModel, ConfigDict, Field


class RoomIn(BaseModel):
    code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=100)
    capacity: int = Field(gt=0, le=10000)
    location: str = Field(min_length=1, max_length=100)
    is_active: bool = True


class RoomOut(RoomIn):
    model_config = ConfigDict(from_attributes=True)

    id: int