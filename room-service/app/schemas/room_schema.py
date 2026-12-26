from pydantic import BaseModel, ConfigDict, Field
from app.schemas.building_schema import BuildingSummary

class RoomIn(BaseModel):
    code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=100)
    building_id: int = Field(gt=0, le=2147483647)
    floor: int = Field(gt=0, le=100)
    capacity: int = Field(gt=0, le=10000)
    is_active: bool = True


class RoomOut(RoomIn):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    code: str
    floor: int
    capacity: int
    is_active: bool
    building: BuildingSummary