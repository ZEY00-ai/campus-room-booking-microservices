from pydantic import BaseModel, ConfigDict, Field

class BuildingIn(BaseModel):
    code: str = Field(min_length=1, max_length=100)
    name: str = Field(min_length=1, max_length=100)
    total_floors: int = Field(gt=0, le=100)

class BuildingOut(BuildingIn):
    model_config= ConfigDict(from_attributes=True)
    id:int

class BuildingSummary(BaseModel):
    model_config= ConfigDict(from_attributes=True)
    id: int
    code: str
    name: str