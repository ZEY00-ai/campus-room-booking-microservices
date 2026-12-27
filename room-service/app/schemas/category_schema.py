from pydantic import BaseModel, ConfigDict, Field

class CategoryIn(BaseModel):
    code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=100)
    description: str | None = Field(None, max_length=500)

class CategoryOut(CategoryIn):
    model_config = ConfigDict(from_attributes=True)

    id: int


class CategorySummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str