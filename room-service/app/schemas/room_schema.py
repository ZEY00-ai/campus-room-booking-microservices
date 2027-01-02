from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.building_schema import BuildingSummary
from app.schemas.category_schema import CategorySummary

Facility = Annotated[str, Field(min_length=1, max_length=50)]

#input saat menambahkan atau mengubah ruangan
class RoomIn(BaseModel):
    code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=100)
    category_id: int = Field(gt=0, le=2147483647)
    building_id: int = Field(gt=0, le=2147483647)
    floor: int = Field(gt=0, le=100)
    capacity: int = Field(gt=0, le=10000)
    description: str | None = Field(None, max_length=1000)
    facilities: list[Facility] = Field(default_factory=list, max_length=30)
    image_url: str | None = Field(None, max_length=500, pattern=r"^https?://")
    is_active: bool = True

#output saat mengambil data ruangan
class RoomOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    floor: int
    capacity: int
    description: str | None
    facilities: list[str]
    image_url: str | None
    is_active: bool
    category: CategorySummary
    building: BuildingSummary